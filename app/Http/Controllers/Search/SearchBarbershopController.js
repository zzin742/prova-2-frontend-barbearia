import BarbershopElasticService from '../../../Services/BarbershopElasticService.js'
import httpError from '../../../../utils/httpError.js'
import { readPage } from '../../../../utils/pagination.js'

/** GET /search/barbershops?q=: busca no Elasticsearch (multi_match + fuzziness), formato paginado. */
export default async function SearchBarbershopController(request, response) {
    try {
        const { page, limit } = readPage(request.query)
        return response.json(await BarbershopElasticService.search(request.query.q, { page, limit }))
    } catch (error) {
        return httpError(response, error)
    }
}
