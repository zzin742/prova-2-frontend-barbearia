import AuthService, { AuthError } from '../../Services/AuthService.js'

/**
 * O ÚNICO middleware de autenticação: protege tudo, menos POST /login e POST /users.
 * Lê o JWT do cookie auth_token (nunca de cabeçalho montado à mão), distingue token ausente,
 * inválido e expirado (sempre 401) e coloca o id do token em request.userId.
 */
export default function AuthMiddleware(request, response, next) {
    try {
        request.userId = AuthService.verify(request.cookies?.auth_token)
        return next()
    } catch (error) {
        const message = error instanceof AuthError ? error.message : 'Token inválido'
        return response.status(401).json({ error: message })
    }
}
