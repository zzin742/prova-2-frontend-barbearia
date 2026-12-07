import { httpRequests, httpDuration } from '../../../utils/metrics.js'

/** Sem rota casada: o AuthMiddleware barrou antes (401) ou a rota não existe (404). */
const UNMATCHED = { 401: 'nao_autenticada' }

/**
 * Mede cada requisição: contador e histograma por método, rota e status.
 * A rota é o padrão (/barbershops/:id), nunca a URL com ids: cada valor de label vira uma série.
 */
export default function MetricsMiddleware(request, response, next) {
    const stopTimer = httpDuration.startTimer()

    response.on('finish', () => {
        const route = request.route ? `${request.baseUrl}${request.route.path}` : (UNMATCHED[response.statusCode] ?? 'nao_encontrada')
        const labels = { method: request.method, route, status: String(response.statusCode) }

        httpRequests.inc(labels)
        stopTimer(labels)
    })

    return next()
}
