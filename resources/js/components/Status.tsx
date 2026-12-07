type StatusProps = {
    isLoading: boolean
    error: string
    success?: string
    loadingText?: string
}

/** Os três estados visíveis de toda tela que fala com a API: carregando, erro e sucesso. */
export default function Status({ isLoading, error, success = "", loadingText = "Carregando…" }: StatusProps) {
    if (isLoading) {
        return <p className="status status-loading" role="status"><span className="spinner" />{loadingText}</p>
    }

    if (error) {
        return <p className="status status-error" role="alert">{error}</p>
    }

    if (success) {
        return <p className="status status-success" role="status">{success}</p>
    }

    return null
}
