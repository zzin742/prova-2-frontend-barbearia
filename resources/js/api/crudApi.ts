import clientApi from "./clientApi"
import { readCache } from "./cacheHeader"
import type { Cached, Paginated } from "../types/models"

/**
 * Fábrica GENÉRICA de CRUD: o mesmo código tipado atende qualquer entidade.
 * T é o model que a API devolve; TCreate e TUpdate são os corpos derivados dele.
 */
export const createCrudApi = <T extends { id: number }, TCreate, TUpdate = Partial<TCreate>>(resource: string) => ({
    list: async (page: number, limit = 10, signal?: AbortSignal): Promise<Cached<Paginated<T>>> => {
        const response = await clientApi.get<Paginated<T>>(`/${resource}`, { params: { page, limit }, signal })
        return { data: response.data, cache: readCache(response.headers) }
    },
    find: async (id: number, signal?: AbortSignal): Promise<T> => {
        const { data } = await clientApi.get<T>(`/${resource}/${id}`, { signal })
        return data
    },
    create: async (body: TCreate): Promise<T> => {
        const { data } = await clientApi.post<T>(`/${resource}`, body)
        return data
    },
    update: async (id: number, body: TUpdate): Promise<T> => {
        const { data } = await clientApi.put<T>(`/${resource}/${id}`, body)
        return data
    },
    remove: async (id: number): Promise<void> => {
        await clientApi.delete(`/${resource}/${id}`)
    }
})
