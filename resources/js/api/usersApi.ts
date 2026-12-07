import clientApi from "./clientApi"
import { readCache } from "./cacheHeader"
import type { Cached, Paginated, User } from "../types/models"

/** GET /users?page=&limit=: o diretório de clientes, com o selo do cache. */
export const listUsers = async (page: number, limit: number, signal?: AbortSignal): Promise<Cached<Paginated<User>>> => {
    const response = await clientApi.get<Paginated<User>>("/users", { params: { page, limit }, signal })
    return { data: response.data, cache: readCache(response.headers) }
}
