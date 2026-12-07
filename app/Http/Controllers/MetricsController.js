import { register } from '../../../utils/metrics.js'

/** GET /metrics: o texto que o Prometheus coleta pela data-network. O Nginx devolve 404 para o navegador. */
export default async function MetricsController(request, response) {
    response.set('Content-Type', register.contentType)
    return response.end(await register.metrics())
}
