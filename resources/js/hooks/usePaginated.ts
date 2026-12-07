import { useState } from "react"
import { useAxios } from "./useAxios"
import type { Cached, CacheStatus, Paginated } from "../types/models"

export type PaginatedState<T> = {
    rows: T[]
    page: number
    next: number | null
    total: number
    cache: CacheStatus | null
    isLoading: boolean
    error: string
    goTo: (page: number) => void
    reload: () => void
}

/** Hook genérico de lista paginada: guarda a página atual e reaproveita o useAxios<T>. */
export const usePaginated = <T,>(
    fetchPage: (page: number, signal: AbortSignal) => Promise<Cached<Paginated<T>>>,
    initialPage = 1
): PaginatedState<T> => {
    const [page, setPage] = useState<number>(initialPage)
    const { data, isLoading, error, reload } = useAxios<Cached<Paginated<T>>>((signal) => fetchPage(page, signal), [page])

    return {
        rows: data?.data.data ?? [],
        page,
        next: data?.data.next ?? null,
        total: data?.data.total ?? 0,
        cache: data?.cache ?? null,
        isLoading,
        error,
        goTo: setPage,
        reload
    }
}
