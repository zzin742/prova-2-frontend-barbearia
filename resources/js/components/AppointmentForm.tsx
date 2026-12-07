import { useState, type ChangeEvent, type FormEvent } from "react"
import Status from "./Status"
import { toLocalInput } from "../utils/format"
import type { Appointment, AppointmentCreate, Barbershop } from "../types/models"

export const SERVICES = ["Corte", "Barba", "Corte e barba", "Degradê", "Sobrancelha", "Pigmentação"] as const

type FormState = { id_barbershop: string; service: string; scheduled_at: string; notes: string }

type AppointmentFormProps = {
    barbershops: Barbershop[]
    initial?: Appointment | null
    isSaving: boolean
    error: string
    submitLabel: string
    onSubmit: (body: AppointmentCreate) => void
    onCancel?: () => void
}

const toForm = (appointment: Appointment | null | undefined, barbershops: Barbershop[]): FormState => ({
    id_barbershop: String(appointment?.id_barbershop ?? barbershops[0]?.id ?? ""),
    service: appointment?.service ?? SERVICES[0],
    scheduled_at: appointment ? toLocalInput(appointment.scheduled_at) : "",
    notes: appointment?.notes ?? ""
})

const validate = ({ id_barbershop, service, scheduled_at }: FormState, isNew: boolean): string => {
    const date = new Date(scheduled_at)
    const problems = [
        id_barbershop ? "" : "Escolha a barbearia",
        service.trim().length >= 2 ? "" : "Informe o serviço",
        Number.isNaN(date.getTime()) ? "Escolha data e hora" : "",
        isNew && date.getTime() < Date.now() ? "Escolha um horário no futuro" : ""
    ]
    return problems.find(Boolean) ?? ""
}

/** Formulário controlado reaproveitado para criar e editar (o estado da lista fica na página: estado levantado). */
export default function AppointmentForm({ barbershops, initial = null, isSaving, error, submitLabel, onSubmit, onCancel }: AppointmentFormProps) {
    const [form, setForm] = useState<FormState>(() => toForm(initial, barbershops))
    const [problem, setProblem] = useState<string>("")

    const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const found = validate(form, !initial)
        setProblem(found)

        if (found) {
            return
        }

        const { id_barbershop, service, scheduled_at, notes } = form
        onSubmit({
            id_barbershop: Number(id_barbershop),
            service: service.trim(),
            scheduled_at: new Date(scheduled_at).toISOString(),
            notes: notes.trim() || null
        })
    }

    return (
        <form className="form form-grid" onSubmit={handleSubmit} noValidate>
            <label className="field">
                <span>Barbearia</span>
                <select name="id_barbershop" value={form.id_barbershop} onChange={handleChange}>
                    {barbershops.map(({ id, name, neighborhood }) => (
                        <option key={id} value={id}>{name}{neighborhood ? ` · ${neighborhood}` : ""}</option>
                    ))}
                </select>
            </label>
            <label className="field">
                <span>Serviço</span>
                <select name="service" value={form.service} onChange={handleChange}>
                    {SERVICES.map((service) => <option key={service} value={service}>{service}</option>)}
                </select>
            </label>
            <label className="field">
                <span>Data e hora</span>
                <input type="datetime-local" name="scheduled_at" value={form.scheduled_at} onChange={handleChange} />
            </label>
            <label className="field field-wide">
                <span>Observação <small className="muted">(opcional)</small></span>
                <textarea name="notes" rows={2} value={form.notes} onChange={handleChange} placeholder="Ex.: máquina 2 nas laterais" />
            </label>
            <div className="field-wide">
                <Status isLoading={isSaving} error={problem || error} loadingText="Salvando…" />
                <div className="row">
                    <button type="submit" className="btn btn-primary" disabled={isSaving}>{submitLabel}</button>
                    {onCancel ? <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={isSaving}>Cancelar</button> : null}
                </div>
            </div>
        </form>
    )
}
