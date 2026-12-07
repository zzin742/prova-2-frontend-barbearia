import UserService from '../../../Services/UserService.js'
import httpError from '../../../../utils/httpError.js'

/** GET /me: o próprio perfil. O id vem do token (request.userId), nunca da URL. */
export default async function GetMeController(request, response) {
    try {
        return response.json(await UserService.findPublic(request.userId))
    } catch (error) {
        return httpError(response, error)
    }
}
