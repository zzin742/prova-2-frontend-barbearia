import { useEffect, useState } from "react"

/** Devolve o valor só depois de `delayMs` sem mudança (a busca espera o usuário parar de digitar). */
export const useDebounce = <T,>(value: T, delayMs = 300): T => {
    const [debounced, setDebounced] = useState<T>(value)

    useEffect(() => {
        const timer = window.setTimeout(() => setDebounced(value), delayMs)
        return () => window.clearTimeout(timer)
    }, [value, delayMs])

    return debounced
}
