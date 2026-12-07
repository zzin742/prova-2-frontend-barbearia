import ValidationError from '../app/Services/ValidationError.js'

/** Resposta de erro padrão dos Controllers: regra de negócio vira 4xx legível; o resto, 500. */
export default function httpError(response, error) {
    if (error instanceof ValidationError) {
        return response.status(error.status).json({ error: error.message })
    }

    console.error(error)
    return response.status(500).json({ error: 'Erro interno no servidor' })
}
