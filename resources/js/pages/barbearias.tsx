import { useState } from "react"
import { barbershopApi } from "../api/barbershopsApi"
import { usePaginated } from "../hooks/usePaginated"
import { getErrorMessage } from "../utils/errors"
import { whatsappLink } from "../utils/format"
import { mountPage } from "../utils/mount"
import Layout from "../components/Layout"
import Table, { type Column } from "../components/Table"
import Pagination from "../components/Pagination"
import CacheBadge from "../components/CacheBadge"
import Status from "../components/Status"
import BarbershopForm from "../components/BarbershopForm"
import type { Barbershop, BarbershopCreate } from "../types/models"

type Editing = { mode: "create" } | { mode: "edit"; shop: Barbershop } | null

/** V6 · Barbearias: CRUD completo, reaproveitando usePaginated, Table, Pagination e CacheBadge da V2. */
function BarbershopsPage() {
    const { rows, page, next, total, cache, isLoading, error, goTo, reload } = usePaginated<Barbershop>(
        (currentPage, signal) => barbershopApi.list(currentPage, 8, signal)
    )
    const [editing, setEditing] = useState<Editing>(null)
    const [isSaving, setIsSaving] = useState<boolean>(false)
    const [actionError, setActionError] = useState<string>("")
    const [success, setSuccess] = useState<string>("")

    const run = async (action: () => Promise<void>, message: string) => {
        setIsSaving(true)
        setActionError("")
        setSuccess("")
        try {
            await action()
            setSuccess(message)
            setEditing(null)
            reload()
        } catch (err) {
            setActionError(getErrorMessage(err))
        }
        setIsSaving(false)
    }

    const handleSubmit = (body: BarbershopCreate) => {
        const isEdit = editing?.mode === "edit"
        const action = isEdit
            ? async () => { await barbershopApi.update(editing.shop.id, body) }
            : async () => { await barbershopApi.create(body) }
        run(action, isEdit ? "Barbearia salva." : "Barbearia cadastrada.")
    }

    const handleDelete = (shop: Barbershop) => {
        const isConfirmed = window.confirm(`Excluir ${shop.name}? Os agendamentos e as mensagens dela também somem.`)
        if (!isConfirmed) {
            return
        }
        run(() => barbershopApi.remove(shop.id), "Barbearia excluída.")
    }

    const handleNew = () => {
        setEditing({ mode: "create" })
        setActionError("")
    }

    const handleCancel = () => setEditing(null)

    const columns: Column<Barbershop>[] = [
        { key: "logo", header: "", render: ({ logo }) => <img className="shop-logo" src={logo ?? "/img/logo.png"} alt="" width={40} height={40} /> },
        { key: "name", header: "Barbearia", render: ({ name, description }) => <><strong>{name}</strong><div className="muted small clamp">{description ?? ""}</div></> },
        { key: "where", header: "Onde", render: ({ neighborhood, city }) => [neighborhood, city].filter(Boolean).join(" · ") },
        {
            key: "whatsapp", header: "WhatsApp", render: ({ whatsapp }) => {
                const link = whatsappLink(whatsapp)
                return link ? <a href={link} target="_blank" rel="noreferrer">{whatsapp}</a> : <span className="muted">—</span>
            }
        },
        {
            key: "actions", header: "", className: "nowrap", render: (shop) => (
                <div className="row">
                    <button type="button" className="btn btn-light" onClick={() => setEditing({ mode: "edit", shop })} disabled={isSaving}>Editar</button>
                    <button type="button" className="btn btn-danger" onClick={() => handleDelete(shop)} disabled={isSaving}>Excluir</button>
                </div>
            )
        }
    ]

    const actions = (
        <div className="row">
            <CacheBadge cache={cache} />
            <button type="button" className="btn btn-primary" onClick={handleNew}>Nova barbearia</button>
        </div>
    )

    return (
        <Layout current="/barbearias" title="Barbearias" subtitle="Cadastro das barbearias da região" actions={actions}>
            {editing ? (
                <section className="card">
                    <h2>{editing.mode === "edit" ? `Editar ${editing.shop.name}` : "Nova barbearia"}</h2>
                    <BarbershopForm
                        key={editing.mode === "edit" ? editing.shop.id : "new"}
                        initial={editing.mode === "edit" ? editing.shop : null}
                        isSaving={isSaving}
                        error={actionError}
                        onSubmit={handleSubmit}
                        onCancel={handleCancel}
                    />
                </section>
            ) : null}

            <section className="card">
                <Status isLoading={isLoading} error={error || (editing ? "" : actionError)} success={success} />
                {!isLoading && !error ? <Table rows={rows} columns={columns} rowKey={({ id }) => id} /> : null}
                <Pagination page={page} next={next} total={total} isLoading={isLoading} onChange={goTo} />
            </section>
        </Layout>
    )
}

mountPage(BarbershopsPage)
