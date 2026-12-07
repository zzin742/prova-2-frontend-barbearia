import { useCallback, useEffect, useState } from "react"
import { getErrorMessage } from "../utils/errors"

export type AxiosState<T> = {
    data: T | null
    isLoading: boolean
    error: string
    reload: () => void
    setData: (updater: (current: T | null) => T | null) => void
}

/**
 * Hook genérico de requisição (Aula 09): roda `request` quando `deps` mudam, guarda os 3 estados
 * (carregando, erro, sucesso) e CANCELA a requisição na limpeza do efeito (AbortController).
 */
export const useAxios = <T,>(request: (signal: AbortSignal) => Promise<T>, deps: readonly unknown[]): AxiosState<T> => {
    const [data, setDataState] = useState<T | null>(null)
    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [error, setError] = useState<string>("")
    const [version, setVersion] = useState<number>(0)

    useEffect(() => {
        const controller = new AbortController()

        const run = async () => {
            setIsLoading(true)
            setError("")
            try {
                const result = await request(controller.signal)
                if (controller.signal.aborted) {
                    return
                }
                setDataState(result)
            } catch (err) {
                if (controller.signal.aborted) {
                    return
                }
                setError(getErrorMessage(err))
            }
            setIsLoading(false)
        }

        run()

        return () => controller.abort()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [...deps, version])

    const reload = useCallback(() => setVersion((current) => current + 1), [])
    const setData = useCallback((updater: (current: T | null) => T | null) => setDataState(updater), [])

    return { data, isLoading, error, reload, setData }
}
