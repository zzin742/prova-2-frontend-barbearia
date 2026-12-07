import { parseCookies } from '../../../utils/cookies.js'

/** Lê o cabeçalho Cookie e deixa em request.cookies (o AuthMiddleware pega o auth_token daqui). */
export default function ParseCookiesMiddleware(request, response, next) {
    request.cookies = parseCookies(request.headers.cookie)
    return next()
}
