import axios, { isAxiosError } from "axios"
import { goToLogin } from "../utils/authCookie"

/**
 * O ÚNICO cliente Axios do frontend. baseURL "/api": o Nginx tira o prefixo e repassa ao Node.
 * withCredentials: o navegador manda o cookie auth_token sozinho (nenhum cabeçalho Authorization à mão).
 */
const clientApi = axios.create({
    baseURL: "/api",
    withCredentials: true,
    headers: { Accept: "application/json" }
})

/** 401 em qualquer rota protegida: apaga o cookie e volta ao login. O próprio /login trata o 401 na tela. */
clientApi.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        const isUnauthorized = isAxiosError(error) && error.response?.status === 401
        const isLoginCall = isAxiosError(error) && error.config?.url === "/login"

        if (isUnauthorized && !isLoginCall) {
            goToLogin()
        }

        return Promise.reject(error)
    }
)

export default clientApi
