/** Erro de regra de negócio que vira 4xx na API (status + mensagem legível). */
export default class ValidationError extends Error {
    constructor(message, status = 400) {
        super(message)
        this.status = status
    }
}
