/**
 * Models: o que a API REALMENTE devolve. Campo que pode faltar é `T | null`.
 * Corpos de criação e edição são DERIVADOS dos models (Omit, Pick, Partial), nunca reescritos à mão.
 */

export type User = {
    id: number
    name: string
    email: string
    phone: string | null
    picture: string | null
    created_at: string
}

export type Barbershop = {
    id: number
    name: string
    description: string | null
    address: string | null
    neighborhood: string | null
    city: string
    whatsapp: string | null
    logo: string | null
    created_at: string
    updated_at: string
}

/** Resumo da barbearia que vem junto do agendamento (relação 1×N carregada). */
export type BarbershopSummary = Pick<Barbershop, "id" | "name" | "neighborhood" | "logo">

export type Appointment = {
    id: number
    id_user: number
    id_barbershop: number
    service: string
    scheduled_at: string
    notes: string | null
    created_at: string
    updated_at: string
    barbershop: BarbershopSummary
}

export type Message = {
    id: number
    roomId: number
    userId: number | null
    name: string
    text: string
    sentAt: number
}

/** Resultado da busca: o documento do Elasticsearch, com o id e a nota (score). */
export type BarbershopHit = Pick<Barbershop, "id" | "name" | "description" | "address" | "neighborhood" | "city" | "logo"> & {
    score: number
}

/** Formato paginado de toda listagem: `next` é a próxima página ou null. */
export type Paginated<T> = {
    page: number
    limit: number
    total: number
    next: number | null
    data: T[]
}

/** Selo do cache-aside: o cabeçalho X-Cache da resposta. */
export type CacheStatus = "HIT" | "MISS"

export type Cached<T> = {
    data: T
    cache: CacheStatus | null
}

// ---------- corpos derivados ----------

export type UserCreate = Pick<User, "name" | "email"> & Partial<Pick<User, "phone">> & { password: string }
export type UserUpdate = Partial<Pick<User, "name" | "email" | "phone">> & { password?: string }

export type LoginBody = Pick<User, "email"> & { password: string }
export type LoginResponse = { token: string; expiresIn: number }

type BarbershopEditable = Omit<Barbershop, "id" | "created_at" | "updated_at">
export type BarbershopCreate = Pick<BarbershopEditable, "name"> & Partial<Omit<BarbershopEditable, "name">>
export type BarbershopUpdate = Partial<BarbershopEditable>

type AppointmentEditable = Pick<Appointment, "id_barbershop" | "service" | "scheduled_at" | "notes">
export type AppointmentCreate = AppointmentEditable
export type AppointmentUpdate = Partial<AppointmentEditable>

export type ApiError = { error: string }
