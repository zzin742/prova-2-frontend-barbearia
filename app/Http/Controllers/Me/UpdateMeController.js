import UserService from '../../../Services/UserService.js'
import httpError from '../../../../utils/httpError.js'

/** PUT /me: edita o próprio perfil (antes era PUT /users/:id; agora o cookie diz quem é). */
export default async function UpdateMeController(request, response) {
    try {
        return response.json(await UserService.update(request.userId, request.body ?? {}))
    } catch (error) {
        return httpError(response, error)
    }
}
