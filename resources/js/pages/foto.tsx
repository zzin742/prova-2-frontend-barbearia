import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { isAxiosError } from "axios"
import { getMyPicture, uploadMyPicture } from "../api/meApi"
import { getErrorMessage } from "../utils/errors"
import { mountPage } from "../utils/mount"
import Layout from "../components/Layout"
import Status from "../components/Status"

const EXTENSIONS = ["jpg", "jpeg", "png", "gif", "webp"] as const

const extensionOf = (fileName: string): string => fileName.split(".").pop()?.toLowerCase() ?? ""
const isAllowed = (file: File): boolean => (EXTENSIONS as readonly string[]).includes(extensionOf(file.name))

/** URL temporária para mostrar um blob no <img>; a limpeza do efeito revoga a anterior. */
const useObjectUrl = (blob: Blob | null): string | null => {
    const [url, setUrl] = useState<string | null>(null)

    useEffect(() => {
        const created = blob ? URL.createObjectURL(blob) : null
        setUrl(created)
        return () => {
            if (created) {
                URL.revokeObjectURL(created)
            }
        }
    }, [blob])

    return url
}

/** V4 · Minha foto: preview antes de enviar, rejeita extensão inválida, envia (FormData) e mostra (blob). */
function PicturePage() {
    const [current, setCurrent] = useState<Blob | null>(null)
    const [chosen, setChosen] = useState<File | null>(null)
    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [isSending, setIsSending] = useState<boolean>(false)
    const [error, setError] = useState<string>("")
    const [success, setSuccess] = useState<string>("")
    const inputRef = useRef<HTMLInputElement>(null)

    const currentUrl = useObjectUrl(current)
    const previewUrl = useObjectUrl(chosen)

    const loadCurrent = async (signal?: AbortSignal) => {
        setIsLoading(true)
        try {
            setCurrent(await getMyPicture(signal))
        } catch (err) {
            const isWithoutPicture = isAxiosError(err) && err.response?.status === 404
            setError(isWithoutPicture ? "" : getErrorMessage(err))
        }
        setIsLoading(false)
    }

    useEffect(() => {
        const controller = new AbortController()
        loadCurrent(controller.signal)
        return () => controller.abort()
    }, [])

    const handlePick = () => inputRef.current?.click()

    const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] ?? null
        setSuccess("")
        setError("")

        if (file && !isAllowed(file)) {
            setChosen(null)
            setError(`Extensão .${extensionOf(file.name)} não é aceita. Use: ${EXTENSIONS.join(", ")}`)
            event.target.value = ""
            return
        }

        setChosen(file)
    }

    const handleCancel = () => {
        setChosen(null)
        if (inputRef.current) {
            inputRef.current.value = ""
        }
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        if (!chosen) {
            setError("Escolha uma imagem primeiro")
            return
        }

        setIsSending(true)
        setError("")
        try {
            await uploadMyPicture(chosen)
            handleCancel()
            await loadCurrent()
            setSuccess("Foto atualizada.")
        } catch (err) {
            setError(getErrorMessage(err))
        }
        setIsSending(false)
    }

    const shownUrl = previewUrl ?? currentUrl

    return (
        <Layout current="/foto" title="Minha foto" subtitle="Aparece para a barbearia quando você agenda">
            <section className="card narrow">
                <form className="photo" onSubmit={handleSubmit}>
                    <div className={previewUrl ? "photo-frame is-preview" : "photo-frame"}>
                        {shownUrl ? <img src={shownUrl} alt="Sua foto" /> : <span className="muted">{isLoading ? "Carregando…" : "Sem foto ainda"}</span>}
                        {previewUrl ? <span className="photo-tag">Prévia</span> : null}
                    </div>

                    <input ref={inputRef} type="file" accept={EXTENSIONS.map((ext) => `.${ext}`).join(",")} onChange={handleFile} hidden />

                    <p className="muted small">{chosen ? `${chosen.name} · ${(chosen.size / 1024).toFixed(0)} KB` : `Aceita ${EXTENSIONS.join(", ")} até 5 MB`}</p>

                    <Status isLoading={isSending} error={error} success={success} loadingText="Enviando…" />

                    <div className="row">
                        <button type="button" className="btn btn-light" onClick={handlePick} disabled={isSending}>Escolher imagem</button>
                        {chosen ? <button type="button" className="btn btn-ghost" onClick={handleCancel} disabled={isSending}>Cancelar</button> : null}
                        <button type="submit" className="btn btn-primary" disabled={!chosen || isSending}>Enviar</button>
                    </div>
                </form>
            </section>
        </Layout>
    )
}

mountPage(PicturePage)
