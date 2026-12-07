import { useEffect, useState } from "react"
import { attachMyBarbershops, detachMyBarbershop, listMyBarbershops } from "../api/meApi"
import { barbershopApi } from "../api/barbershopsApi"
import { useAxios } from "../hooks/useAxios"
import { getErrorMessage } from "../utils/errors"
import { mountPage } from "../utils/mount"
import Layout from "../components/Layout"
import Status from "../components/Status"
import type { Barbershop } from "../types/models"

type PageData = { all: Barbershop[]; mine: Barbershop[] }

/** Marca ou desmarca um id na lista (o exemplo da 8.1, para barbearias). */
export const toggleBarbershop = (selectedIds: number[], barbershopId: number): number[] => {
    const isSelected = selectedIds.includes(barbershopId)
    if (isSelected) {
        return selectedIds.filter((id) => id !== barbershopId)
    }
    return [...selectedIds, barbershopId]
}

const loadPage = async (signal: AbortSignal): Promise<PageData> => {
    const [{ data: page }, mine] = await Promise.all([barbershopApi.list(1, 50, signal), listMyBarbershops(signal)])
    return { all: page.data, mine }
}

const idsOf = (shops: Barbershop[]): number[] => shops.map(({ id }) => id)

/** V7 · Relação N×N: as barbearias que eu frequento (dá acesso à sala de chat de cada uma). */
function MyBarbershopsPage() {
    const { data, isLoading, error, setData } = useAxios<PageData>(loadPage, [])
    const [selectedIds, setSelectedIds] = useState<number[]>([])
    const [isSaving, setIsSaving] = useState<boolean>(false)
    const [saveError, setSaveError] = useState<string>("")
    const [success, setSuccess] = useState<string>("")

    const savedIds = idsOf(data?.mine ?? [])

    useEffect(() => {
        setSelectedIds(idsOf(data?.mine ?? []))
    }, [data?.mine])

    const toAttach = selectedIds.filter((id) => !savedIds.includes(id))
    const toDetach = savedIds.filter((id) => !selectedIds.includes(id))
    const hasChanges = toAttach.length + toDetach.length > 0

    const handleToggle = (id: number) => () => {
        setSelectedIds((current) => toggleBarbershop(current, id))
        setSuccess("")
    }

    const handleReset = () => setSelectedIds(savedIds)

    /** Associa todas as novas de uma vez (array de ids) e desassocia as removidas em paralelo. */
    const handleSave = async () => {
        setIsSaving(true)
        setSaveError("")
        setSuccess("")
        try {
            await Promise.all([
                ...(toAttach.length > 0 ? [attachMyBarbershops(toAttach)] : []),
                ...toDetach.map((id) => detachMyBarbershop(id))
            ])
            const mine = await listMyBarbershops()
            setData((current) => current ? { ...current, mine } : current)
            setSuccess(`Pronto: você frequenta ${mine.length} barbearia${mine.length === 1 ? "" : "s"}.`)
        } catch (err) {
            setSaveError(getErrorMessage(err))
        }
        setIsSaving(false)
    }

    const actions = (
        <div className="row">
            {hasChanges ? <button type="button" className="btn btn-ghost" onClick={handleReset} disabled={isSaving}>Desfazer</button> : null}
            <button type="button" className="btn btn-primary" onClick={handleSave} disabled={!hasChanges || isSaving}>
                Salvar{hasChanges ? ` (${toAttach.length} +, ${toDetach.length} −)` : ""}
            </button>
        </div>
    )

    return (
        <Layout current="/minhas-barbearias" title="Barbearias que frequento" subtitle="Marque as suas: cada uma abre a sala de chat dela" actions={actions}>
            <Status isLoading={isLoading || isSaving} error={error || saveError} success={success} loadingText={isSaving ? "Salvando…" : "Carregando…"} />
            <ul className="choice-grid">
                {(data?.all ?? []).map(({ id, name, neighborhood, city, logo }) => {
                    const isChecked = selectedIds.includes(id)
                    return (
                        <li key={id}>
                            <label className={isChecked ? "choice is-checked" : "choice"}>
                                <input type="checkbox" checked={isChecked} onChange={handleToggle(id)} disabled={isSaving} />
                                <img className="shop-logo" src={logo ?? "/img/logo.png"} alt="" width={44} height={44} />
                                <span className="grow">
                                    <strong>{name}</strong>
                                    <span className="muted small">{[neighborhood, city].filter(Boolean).join(" · ")}</span>
                                </span>
                            </label>
                        </li>
                    )
                })}
            </ul>
        </Layout>
    )
}

mountPage(MyBarbershopsPage)
