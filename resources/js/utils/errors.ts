import { isAxiosError } from "axios"
import type { ApiError } from "../types/models"

/** Mensagem legível para qualquer erro: a do servidor ({ error }) ou uma genérica. */
export const getErrorMessage = (error: unknown): string => {
    const isCanceled = isAxiosError(error) && error.code === "ERR_CANCELED"

    if (isCanceled) {
        return ""
    }

    const serverMessage = isAxiosError<ApiError>(error) ? error.response?.data?.error : undefined
    const status = isAxiosError(error) ? error.response?.status : undefined

    return serverMessage ?? (status ? `Erro ${status} ao falar com a API` : "Não foi possível falar com a API")
}
