/** Qualquer rota que não existe. */
export default function NotFoundController(request, response) {
    return response.status(404).json({ error: `Rota não encontrada: ${request.method} ${request.path}` })
}
