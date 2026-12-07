/** Lê o cabeçalho Cookie ("a=1; b=2") e devolve { a: '1', b: '2' }. Usado pela API e pelo websocket. */
export function parseCookies(header) {
    const cookies = {}

    for (const part of String(header ?? '').split(';')) {
        const [rawName, ...rest] = part.split('=')
        const name = rawName?.trim()

        if (!name) {
            continue
        }

        cookies[name] = decodeURIComponent(rest.join('=').trim())
    }

    return cookies
}
