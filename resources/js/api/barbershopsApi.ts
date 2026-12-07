import clientApi from "./clientApi"
import { createCrudApi } from "./crudApi"
import type { Barbershop, BarbershopCreate, BarbershopHit, BarbershopUpdate, Message, Paginated } from "../types/models"

/** CRUD da terceira entidade, saído da fábrica genérica. */
export const barbershopApi = createCrudApi<Barbershop, BarbershopCreate, BarbershopUpdate>("barbershops")

/** Histórico da sala de chat (só quem frequenta a barbearia; senão 403). */
export const listRoomMessages = async (barbershopId: number, signal?: AbortSignal): Promise<Message[]> => {
    const { data } = await clientApi.get<Message[]>(`/barbershops/${barbershopId}/messages`, { signal })
    return data
}

/** GET /search/barbershops?q=: Elasticsearch (multi_match com fuzziness). */
export const searchBarbershops = async (q: string, page: number, signal?: AbortSignal): Promise<Paginated<BarbershopHit>> => {
    const { data } = await clientApi.get<Paginated<BarbershopHit>>("/search/barbershops", { params: { q, page, limit: 10 }, signal })
    return data
}
