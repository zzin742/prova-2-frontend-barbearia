import UserService from '../../../Services/UserService.js'
import httpError from '../../../../utils/httpError.js'

/** GET /users?page=&limit=: diretório de clientes, paginado, com cache-aside (X-Cache: HIT/MISS). */
export default async function ListUserController(request, response) {
    try {
        const { data, cache } = await UserService.list(request.query)
        response.set('X-Cache', cache)
        return response.json(data)
    } catch (error) {
        return httpError(response, error)
    }
}
