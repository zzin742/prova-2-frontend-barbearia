import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import Status from "./Status"
import type { Barbershop, BarbershopCreate } from "../types/models"

type Editable = Required<{ [K in keyof BarbershopCreate]: string }>

type BarbershopFormProps = {
    initial?: Barbershop | null
    isSaving: boolean
    error: string
    onSubmit: (body: BarbershopCreate) => void
    onCancel: () => void
}

const FIELDS: { name: keyof Editable; label: string; placeholder?: string; isWide?: boolean }[] = [
    { name: "name", label: "Nome", placeholder: "Corte & Prosa" },
    { name: "neighborhood", label: "Bairro", placeholder: "Centro" },
    { name: "address", label: "Endereço", placeholder: "Rua Maria Fernandes, 120" },
    { name: "city", label: "Cidade", placeholder: "Piracaia" },
    { name: "whatsapp", label: "WhatsApp", placeholder: "5511987650001" },
    { name: "logo", label: "Logo (caminho)", placeholder: "/img/logo.png" },
    { name: "description", label: "Descrição", isWide: true }
]

const toForm = (shop: Barbershop | null | undefined): Editable => ({
    name: shop?.name ?? "",
    description: shop?.description ?? "",
    address: shop?.address ?? "",
    neighborhood: shop?.neighborhood ?? "",
    city: shop?.city ?? "Piracaia",
    whatsapp: shop?.whatsapp ?? "",
    logo: shop?.logo ?? ""
})

/** Vazio vira null: a API guarda "sem valor", não string vazia. */
const toBody = ({ name, ...rest }: Editable): BarbershopCreate => ({
    name: name.trim(),
    ...Object.fromEntries(Object.entries(rest).map(([key, value]) => [key, value.trim() || null]))
})

/** Formulário de criar e editar barbearia (o mesmo componente nos dois casos). */
export default function BarbershopForm({ initial = null, isSaving, error, onSubmit, onCancel }: BarbershopFormProps) {
    const [form, setForm] = useState<Editable>(() => toForm(initial))
    const [problem, setProblem] = useState<string>("")
    const nameRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        nameRef.current?.focus()
    }, [])

    const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const found = form.name.trim().length < 2 ? "Informe o nome da barbearia" : ""
        setProblem(found)

        if (found) {
            nameRef.current?.focus()
            return
        }

        onSubmit(toBody(form))
    }

    return (
        <form className="form form-grid" onSubmit={handleSubmit} noValidate>
            {FIELDS.map(({ name, label, placeholder, isWide }) => (
                <label key={name} className={isWide ? "field field-wide" : "field"}>
                    <span>{label}</span>
                    {isWide
                        ? <textarea name={name} rows={2} value={form[name]} onChange={handleChange} />
                        : <input ref={name === "name" ? nameRef : undefined} name={name} value={form[name]} onChange={handleChange} placeholder={placeholder} />}
                </label>
            ))}
            <div className="field-wide">
                <Status isLoading={isSaving} error={problem || error} loadingText="Salvando…" />
                <div className="row">
                    <button type="submit" className="btn btn-primary" disabled={isSaving}>{initial ? "Salvar" : "Cadastrar"}</button>
                    <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={isSaving}>Cancelar</button>
                </div>
            </div>
        </form>
    )
}
