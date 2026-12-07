import clientApi from "./clientApi"
import type { Appointment, AppointmentCreate, AppointmentUpdate, Barbershop, User, UserUpdate } from "../types/models"

/** API Contextual: quem é o usuário vem do cookie, nunca da URL. */

export const getMe = async (signal?: AbortSignal): Promise<User> => {
    const { data } = await clientApi.get<User>("/me", { signal })
    return data
}

export const updateMe = async (body: UserUpdate): Promise<User> => {
    const { data } = await clientApi.put<User>("/me", body)
    return data
}

/** POST /me/picture (multipart/form-data, campo "image"). */
export const uploadMyPicture = async (file: File): Promise<User> => {
    const form = new FormData()
    form.append("image", file)
    const { data } = await clientApi.post<User>("/me/picture", form)
    return data
}

/** GET /me/picture: a rota exige o cookie, então a imagem vem como blob (o <img> mostra com createObjectURL). */
export const getMyPicture = async (signal?: AbortSignal): Promise<Blob> => {
    const { data } = await clientApi.get<Blob>("/me/picture", { responseType: "blob", signal })
    return data
}

export const listMyAppointments = async (signal?: AbortSignal): Promise<Appointment[]> => {
    const { data } = await clientApi.get<Appointment[]>("/me/appointments", { signal })
    return data
}

export const createMyAppointment = async (body: AppointmentCreate): Promise<Appointment> => {
    const { data } = await clientApi.post<Appointment>("/me/appointments", body)
    return data
}

export const updateMyAppointment = async (id: number, body: AppointmentUpdate): Promise<Appointment> => {
    const { data } = await clientApi.put<Appointment>(`/me/appointments/${id}`, body)
    return data
}

export const deleteMyAppointment = async (id: number): Promise<void> => {
    await clientApi.delete(`/me/appointments/${id}`)
}

/** N×N: as barbearias que eu frequento. */
export const listMyBarbershops = async (signal?: AbortSignal): Promise<Barbershop[]> => {
    const { data } = await clientApi.get<Barbershop[]>("/me/barbershops", { signal })
    return data
}

/** Associa: envia o ARRAY de ids. */
export const attachMyBarbershops = async (barbershopIds: number[]): Promise<Barbershop[]> => {
    const { data } = await clientApi.post<Barbershop[]>("/me/barbershops", { barbershopIds })
    return data
}

export const detachMyBarbershop = async (id: number): Promise<Barbershop[]> => {
    const { data } = await clientApi.delete<Barbershop[]>(`/me/barbershops/${id}`)
    return data
}
