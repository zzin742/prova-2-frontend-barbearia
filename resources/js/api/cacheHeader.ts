import type { AxiosResponse } from "axios"
import type { CacheStatus } from "../types/models"

/** Lê o X-Cache (HIT/MISS) da resposta. O Axios entrega os cabeçalhos em minúsculas. */
export const readCache = (headers: AxiosResponse["headers"]): CacheStatus | null => {
    const value = String(headers["x-cache"] ?? "").toUpperCase()
    const isKnown = value === "HIT" || value === "MISS"

    return isKnown ? (value as CacheStatus) : null
}
