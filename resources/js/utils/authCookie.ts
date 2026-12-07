/**
 * O token vive SÓ no cookie auth_token (path=/, SameSite=Strict). Nada de localStorage.
 * O navegador manda o cookie sozinho para /api e para o handshake do Socket.IO.
 */
const COOKIE = "auth_token"

export const LOGIN_PATH = "/login"
export const HOME_PATH = "/usuarios"

export const readToken = (): string | null => {
    const entry = document.cookie
        .split("; ")
        .find((part) => part.startsWith(`${COOKIE}=`))

    return entry?.slice(COOKIE.length + 1) ?? null
}

export const saveToken = (token: string, maxAgeSeconds: number): void => {
    document.cookie = `${COOKIE}=${token}; path=/; max-age=${maxAgeSeconds}; SameSite=Strict`
}

export const clearToken = (): void => {
    document.cookie = `${COOKIE}=; path=/; max-age=0; SameSite=Strict`
}

type JwtPayload = { id?: number; exp?: number }

/** Lê o payload do JWT (sem validar a assinatura: quem valida é o servidor) para saber se já expirou. */
const decodePayload = (token: string): JwtPayload | null => {
    try {
        const [, body = ""] = token.split(".")
        const json = atob(body.replace(/-/g, "+").replace(/_/g, "/"))
        return JSON.parse(json) as JwtPayload
    } catch {
        return null
    }
}

export const isTokenAlive = (token: string | null): boolean => {
    const payload = token ? decodePayload(token) : null
    const expiresAt = (payload?.exp ?? 0) * 1000

    return expiresAt > Date.now()
}

export const goToLogin = (): void => {
    clearToken()
    window.location.href = LOGIN_PATH
}
