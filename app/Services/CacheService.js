import redis from '../../database/connections/redis.js'
import CONSTANTS from '../../bootstrap/config.js'
import { cacheHits, cacheMisses } from '../../utils/metrics.js'

const prefixOf = (entity) => `cache:${entity}:`

/**
 * Cache-aside no Redis. remember: lê do Redis (HIT); se não achar (MISS), chama o loader (Postgres),
 * grava com TTL e devolve. invalidate: apaga todas as chaves da listagem da entidade (todo POST/PUT/DELETE).
 * Se o Redis cair, a listagem continua funcionando direto pelo Postgres.
 */
async function remember(entity, key, loader, ttlSeconds = CONSTANTS.CACHE_TTL_SECONDS) {
    const fullKey = `${prefixOf(entity)}${key}`
    const cached = await redis.get(fullKey).catch(() => null)

    if (cached) {
        cacheHits.inc({ entity })
        return { data: JSON.parse(cached), cache: 'HIT' }
    }

    const data = await loader()
    cacheMisses.inc({ entity })
    await redis.set(fullKey, JSON.stringify(data), ttlSeconds).catch((error) => console.error('Redis set:', error.message))

    return { data, cache: 'MISS' }
}

async function invalidate(entity) {
    return redis.delByPrefix(prefixOf(entity)).catch((error) => console.error('Redis invalidate:', error.message))
}

export default { remember, invalidate }
