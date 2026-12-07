import type { CacheStatus } from "../types/models"

type CacheBadgeProps = { cache: CacheStatus | null }

/** Selo do cache-aside: HIT veio do Redis, MISS foi ao Postgres e guardou no Redis. */
export default function CacheBadge({ cache }: CacheBadgeProps) {
    if (!cache) {
        return null
    }

    const isHit = cache === "HIT"
    const title = isHit ? "Resposta veio do Redis" : "Resposta veio do Postgres (agora está no Redis)"

    return <span className={isHit ? "badge badge-hit" : "badge badge-miss"} title={title}>{cache}</span>
}
