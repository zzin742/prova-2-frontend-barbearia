const dateTime = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" })
const time = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" })

export const formatDateTime = (value: string | number): string => dateTime.format(new Date(value))
export const formatTime = (value: string | number): string => time.format(new Date(value))

/** "2026-12-14T15:30:00.000Z" -> "2026-12-14T12:30" (valor do <input type="datetime-local">, no fuso local). */
export const toLocalInput = (value: string): string => {
    const date = new Date(value)
    const offset = date.getTimezoneOffset() * 60_000
    return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

export const initials = (name: string): string => name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")

export const whatsappLink = (phone: string | null): string | null => phone ? `https://wa.me/${phone.replace(/\D/g, "")}` : null
