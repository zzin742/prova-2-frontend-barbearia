import clientApi from "./clientApi"
import type { LoginBody, LoginResponse, User, UserCreate } from "../types/models"

/** POST /login: o corpo vai como x-www-form-urlencoded (URLSearchParams). */
export const login = async ({ email, password }: LoginBody): Promise<LoginResponse> => {
    const body = new URLSearchParams({ email, password })
    const { data } = await clientApi.post<LoginResponse>("/login", body)
    return data
}

/** POST /users: cadastro público. */
export const register = async (body: UserCreate): Promise<User> => {
    const { data } = await clientApi.post<User>("/users", body)
    return data
}
