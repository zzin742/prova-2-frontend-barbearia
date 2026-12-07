import BarbershopService from '../../../Services/BarbershopService.js'
import httpError from '../../../../utils/httpError.js'

/** GET /barbershops?page=&limit=: paginado, com cache-aside (X-Cache: HIT/MISS). */
export default async function ListBarbershopController(request, response) {
    try {
        const { data, cache } = await BarbershopService.list(request.query)
        response.set('X-Cache', cache)
        return response.json(data)
    } catch (error) {
        return httpError(response, error)
    }
}
