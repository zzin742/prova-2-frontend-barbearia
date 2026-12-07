import UserService from '../../../Services/UserService.js'
import httpError from '../../../../utils/httpError.js'

/** POST /users (público, sem token): cadastro com senha em bcrypt. */
export default async function CreateUserController(request, response) {
    try {
        const user = await UserService.create(request.body ?? {})
        return response.status(201).json(user)
    } catch (error) {
        return httpError(response, error)
    }
}
