import { useState } from "react"
import { createMyAppointment, deleteMyAppointment, listMyAppointments, updateMyAppointment } from "../api/meApi"
import { barbershopApi } from "../api/barbershopsApi"
import { useAxios } from "../hooks/useAxios"
import { getErrorMessage } from "../utils/errors"
import { formatDateTime } from "../utils/format"
import { mountPage } from "../utils/mount"
import Layout from "../components/Layout"
import Status from "../components/Status"
import AppointmentForm from "../components/AppointmentForm"
import type { Appointment, AppointmentCreate, Barbershop } from "../types/models"

type PageData = { appointments: Appointment[]; barbershops: Barbershop[] }
type Group = { key: string; title: string; items: Appointment[] }

/** Chamadas independentes em paralelo: Promise.all. */
const loadPage = async (signal: AbortSignal): Promise<PageData> => {
    const [appointments, { data: shops }] = await Promise.all([
        listMyAppointments(signal),
        barbershopApi.list(1, 50, signal)
    ])
    return { appointments, barbershops: shops.data }
}

/** Lista aninhada: grupos (próximos / já passaram) com os agendamentos dentro. */
const groupByTime = (appointments: Appointment[]): Group[] => {
    const now = Date.now()
    const isUpcoming = ({ scheduled_at }: Appointment) => new Date(scheduled_at).getTime() >= now
    return [
        { key: "next", title: "Próximos", items: appointments.filter(isUpcoming) },
        { key: "past", title: "Já passaram", items: appointments.filter((item) => !isUpcoming(item)).reverse() }
    ]
}

const sortBySchedule = (items: Appointment[]): Appointment[] =>
    [...items].sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime())

/** V5 · Meus agendamentos: CRUD do que pertence ao usuário (/me/appointments). */
function AppointmentsPage() {
    const { data, isLoading, error, setData } = useAxios<PageData>(loadPage, [])
    const [editingId, setEditingId] = useState<number | null>(null)
    const [isCreating, setIsCreating] = useState<boolean>(false)
    const [isSaving, setIsSaving] = useState<boolean>(false)
    const [actionError, setActionError] = useState<string>("")
    const [success, setSuccess] = useState<string>("")

    const appointments = data?.appointments ?? []
    const barbershops = data?.barbershops ?? []

    const replaceAppointments = (update: (items: Appointment[]) => Appointment[]) =>
        setData((current) => current ? { ...current, appointments: sortBySchedule(update(current.appointments)) } : current)

    const run = async (action: () => Promise<void>, message: string) => {
        setIsSaving(true)
        setActionError("")
        setSuccess("")
        try {
            await action()
            setSuccess(message)
        } catch (err) {
            setActionError(getErrorMessage(err))
        }
        setIsSaving(false)
    }

    const handleCreate = (body: AppointmentCreate) => run(async () => {
        const created = await createMyAppointment(body)
        replaceAppointments((items) => [...items, created])
        setIsCreating(false)
    }, "Agendamento criado.")

    const handleUpdate = (id: number) => (body: AppointmentCreate) => run(async () => {
        const updated = await updateMyAppointment(id, body)
        replaceAppointments((items) => items.map((item) => item.id === id ? updated : item))
        setEditingId(null)
    }, "Agendamento alterado.")

    const handleDelete = (appointment: Appointment) => {
        const isConfirmed = window.confirm(`Cancelar ${appointment.service} em ${appointment.barbershop.name}?`)
        if (!isConfirmed) {
            return
        }
        run(async () => {
            await deleteMyAppointment(appointment.id)
            replaceAppointments((items) => items.filter(({ id }) => id !== appointment.id))
        }, "Agendamento cancelado.")
    }

    const handleOpenCreate = () => {
        setIsCreating(true)
        setEditingId(null)
        setActionError("")
    }

    const handleCloseCreate = () => setIsCreating(false)
    const handleCloseEdit = () => setEditingId(null)
    const handleEdit = (id: number) => () => {
        setEditingId(id)
        setIsCreating(false)
        setActionError("")
    }

    const actions = <button type="button" className="btn btn-primary" onClick={handleOpenCreate} disabled={isLoading || barbershops.length === 0}>Novo agendamento</button>

    return (
        <Layout current="/agendamentos" title="Meus agendamentos" subtitle="Seus horários marcados" actions={actions}>
            <Status isLoading={isLoading} error={error} />
            {!editingId ? <Status isLoading={false} error={isCreating ? "" : actionError} success={success} /> : null}

            {isCreating ? (
                <section className="card">
                    <h2>Novo agendamento</h2>
                    <AppointmentForm barbershops={barbershops} isSaving={isSaving} error={actionError} submitLabel="Agendar" onSubmit={handleCreate} onCancel={handleCloseCreate} />
                </section>
            ) : null}

            {data ? groupByTime(appointments).map(({ key, title, items }) => (
                <section key={key} className="group">
                    <h2 className="group-title">{title} <span className="count">{items.length}</span></h2>
                    {items.length === 0 ? <p className="empty">Nenhum agendamento.</p> : null}
                    <ul className="list">
                        {items.map((item) => (
                            <li key={item.id} className="card list-item">
                                {editingId === item.id ? (
                                    <AppointmentForm barbershops={barbershops} initial={item} isSaving={isSaving} error={actionError} submitLabel="Salvar" onSubmit={handleUpdate(item.id)} onCancel={handleCloseEdit} />
                                ) : (
                                    <div className="appointment">
                                        <img className="shop-logo" src={item.barbershop.logo ?? "/img/logo.png"} alt="" width={48} height={48} />
                                        <div className="grow">
                                            <strong>{item.service}</strong>
                                            <span className="muted"> · {item.barbershop.name}</span>
                                            <div className="when">{formatDateTime(item.scheduled_at)}</div>
                                            {item.notes ? <p className="muted small">{item.notes}</p> : null}
                                        </div>
                                        <div className="row">
                                            <button type="button" className="btn btn-light" onClick={handleEdit(item.id)} disabled={isSaving}>Editar</button>
                                            <button type="button" className="btn btn-danger" onClick={() => handleDelete(item)} disabled={isSaving}>Cancelar</button>
                                        </div>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                </section>
            )) : null}
        </Layout>
    )
}

mountPage(AppointmentsPage)
