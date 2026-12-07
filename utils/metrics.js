import { Registry, Histogram, Counter, collectDefaultMetrics } from 'prom-client'

/**
 * Métricas no formato do Prometheus. Cada processo tem o seu registro; o Prometheus coleta o do nodeweb
 * (GET /metrics, só pela data-network).
 */
export const register = new Registry()

collectDefaultMetrics({ register })

// Cada requisição HTTP: o Grafana tira daqui requisições por segundo por rota e a taxa de erro (4xx/5xx)
export const httpRequests = new Counter({
    name: 'http_requests_total',
    help: 'Requisições HTTP atendidas, por método, rota e status',
    labelNames: ['method', 'route', 'status'],
    registers: [register]
})

export const httpDuration = new Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duração das requisições HTTP em segundos',
    labelNames: ['method', 'route', 'status'],
    buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5],
    registers: [register]
})

// Cache-aside do Redis: o Grafana calcula a taxa de acerto = hits / (hits + misses)
export const cacheHits = new Counter({
    name: 'cache_hits_total',
    help: 'Leituras de listagem servidas pelo Redis (HIT)',
    labelNames: ['entity'],
    registers: [register]
})

export const cacheMisses = new Counter({
    name: 'cache_misses_total',
    help: 'Leituras de listagem que foram ao Postgres (MISS)',
    labelNames: ['entity'],
    registers: [register]
})

export const jobsDispatched = new Counter({
    name: 'jobs_dispatched_total',
    help: 'Jobs entregues ao RabbitMQ, por Job e fila',
    labelNames: ['job', 'queue'],
    registers: [register]
})

// Séries que a API despacha começam em 0: sem isso o increase() do Grafana perde o primeiro despacho
jobsDispatched.inc({ job: 'SyncElasticJob', queue: 'sync-elastic' }, 0)

// Métrica extra: uploads de foto aceitos
export const uploadsTotal = new Counter({
    name: 'uploads_total',
    help: 'Imagens enviadas e gravadas no volume',
    registers: [register]
})
