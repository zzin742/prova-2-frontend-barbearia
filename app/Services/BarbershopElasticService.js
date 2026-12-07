import elastic from '../../database/connections/elastic.js'
import BarbershopModel from '../Models/BarbershopModel.js'
import { paginated } from '../../utils/pagination.js'

/**
 * Cópia das barbearias no Elasticsearch (índice "barbershops"). O Postgres é a fonte da verdade.
 * QUEM ESCREVE no índice é só o SyncElasticJob (worker da fila sync-elastic), chamando sync().
 * QUEM LÊ (search) é o Controller da busca e a Tool do MCP.
 */
const INDEX = 'barbershops'
const SEARCH_FIELDS = ['name^3', 'neighborhood^2', 'description', 'address', 'city']

const toDocument = (shop) => ({
    name: shop.name,
    description: shop.description,
    address: shop.address,
    neighborhood: shop.neighborhood,
    city: shop.city,
    logo: shop.logo
})

/** Espelha uma barbearia pelo id: existe no Postgres → upsert; não existe mais → remove. */
async function sync(id) {
    const shop = await BarbershopModel.findByPk(id)

    if (!shop) {
        const { data } = await elastic.delete(`/${INDEX}/_doc/${id}`, {
            params: { refresh: 'true' },
            validateStatus: (status) => status === 200 || status === 404
        })
        return data.result
    }

    const { data } = await elastic.put(`/${INDEX}/_doc/${shop.id}`, toDocument(shop), { params: { refresh: 'true' } })
    return data.result
}

/** Busca com multi_match e tolerância a erro de digitação (fuzziness). Devolve o formato paginado. */
async function search(q, { page, limit }) {
    const text = String(q ?? '').trim()

    if (!text) {
        return paginated({ page, limit, total: 0, data: [] })
    }

    const { data } = await elastic.post(`/${INDEX}/_search`, {
        from: (page - 1) * limit,
        size: limit,
        track_total_hits: true,
        query: {
            multi_match: { query: text, fields: SEARCH_FIELDS, fuzziness: 'AUTO', operator: 'or' }
        }
    }, { validateStatus: (status) => status === 200 || status === 404 })

    const hits = data?.hits?.hits ?? []
    const total = data?.hits?.total?.value ?? 0
    const results = hits.map((hit) => ({ id: Number(hit._id), score: hit._score, ...hit._source }))

    return paginated({ page, limit, total, data: results })
}

export default { INDEX, toDocument, sync, search }
