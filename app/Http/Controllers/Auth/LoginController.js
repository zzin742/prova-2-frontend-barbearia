import AuthService, { AuthError } from '../../../Services/AuthService.js'
import httpError from '../../../../utils/httpError.js'

/**
 * POST /login (público). Body: email e password (x-www-form-urlencoded ou JSON).
 * Devolve o JWT e a validade; o frontend grava no cookie auth_token (path=/, SameSite=Strict, max-age).
 */
export default async function LoginController(request, response) {
    const { email, password } = request.body ?? {}

    if (!email || !password) {
        return response.status(400).json({ error: 'Informe e-mail e senha' })
    }

    try {
        const { token, expiresIn } = await AuthService.login(email, password)
        return response.json({ token, expiresIn })
    } catch (error) {
        if (error instanceof AuthError) {
            return response.status(401).json({ error: error.message })
        }

        return httpError(response, error)
    }
}
