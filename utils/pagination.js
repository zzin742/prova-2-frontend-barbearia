/** Lê ?page= e ?limit= com limites seguros e devolve também o offset. */
export function readPage(query, { defaultLimit = 10, maxLimit = 50 } = {}) {
    const page = Math.max(1, Number(query?.page) || 1)
    const requested = Number(query?.limit) || defaultLimit
    const limit = Math.min(maxLimit, Math.max(1, requested))

    return { page, limit, offset: (page - 1) * limit }
}

/** Monta o formato paginado da prova: page, limit, total, next (ou null) e data. */
export function paginated({ page, limit, total, data }) {
    const next = page * limit < total ? page + 1 : null

    return { page, limit, total, next, data }
}
