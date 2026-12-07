import { useState, type ChangeEvent, type FormEvent } from "react"
import { login, register } from "../api/authApi"
import { HOME_PATH, isTokenAlive, readToken, saveToken } from "../utils/authCookie"
import { getErrorMessage } from "../utils/errors"
import { mountPage } from "../utils/mount"
import Status from "../components/Status"
import type { UserCreate } from "../types/models"

type Mode = "login" | "register"
type FormState = UserCreate & { phone: string }

const EMPTY_FORM: FormState = { name: "", email: "", password: "", phone: "" }
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Validação antes de enviar: devolve a mensagem do primeiro problema ou "". */
const validate = ({ name, email, password }: FormState, isRegister: boolean): string => {
    const problems = [
        isRegister && name.trim().length < 2 ? "Informe seu nome" : "",
        EMAIL.test(email) ? "" : "Informe um e-mail válido",
        password.length >= 6 ? "" : "A senha tem 6 caracteres ou mais"
    ]
    return problems.find(Boolean) ?? ""
}

/** V1 · Login e cadastro. Grava o cookie auth_token e vai para a lista. */
function LoginPage() {
    const [mode, setMode] = useState<Mode>("login")
    const [form, setForm] = useState<FormState>(EMPTY_FORM)
    const [error, setError] = useState<string>("")
    const [isLoading, setIsLoading] = useState<boolean>(false)

    const isRegister = mode === "register"

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
    }

    const handleToggleMode = () => {
        setMode((current) => current === "login" ? "register" : "login")
        setError("")
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const problem = validate(form, isRegister)
        setError(problem)

        if (problem) {
            return
        }

        setIsLoading(true)
        try {
            const { name, email, password, phone } = form
            if (isRegister) {
                await register({ name, email, password, phone: phone || null })
            }
            const { token, expiresIn } = await login({ email, password })
            saveToken(token, expiresIn)
            window.location.href = HOME_PATH
        } catch (err) {
            setError(getErrorMessage(err))
            setIsLoading(false)
        }
    }

    return (
        <main className="auth">
            <section className="auth-side">
                <img src="/img/logo.png" alt="" width={72} height={72} />
                <h1>Na Régua</h1>
                <p>As barbearias de Piracaia num lugar só: agende o corte, acompanhe a sua barbearia e converse com quem também frequenta.</p>
                <ul className="auth-points">
                    <li>Agendamento sem ligação</li>
                    <li>Chat por barbearia</li>
                    <li>Busca que entende erro de digitação</li>
                </ul>
            </section>

            <section className="auth-card card">
                <h2>{isRegister ? "Criar conta" : "Entrar"}</h2>
                <p className="muted">{isRegister ? "Leva menos de um minuto." : "Use seu e-mail e senha."}</p>

                <form className="form" onSubmit={handleSubmit} noValidate>
                    {isRegister ? (
                        <label className="field">
                            <span>Nome</span>
                            <input name="name" value={form.name} onChange={handleChange} autoComplete="name" />
                        </label>
                    ) : null}
                    <label className="field">
                        <span>E-mail</span>
                        <input name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" autoFocus />
                    </label>
                    <label className="field">
                        <span>Senha</span>
                        <input name="password" type="password" value={form.password} onChange={handleChange} autoComplete={isRegister ? "new-password" : "current-password"} />
                    </label>
                    {isRegister ? (
                        <label className="field">
                            <span>WhatsApp <small className="muted">(opcional)</small></span>
                            <input name="phone" value={form.phone} onChange={handleChange} placeholder="11 98765-4321" autoComplete="tel" />
                        </label>
                    ) : null}

                    <Status isLoading={isLoading} error={error} loadingText={isRegister ? "Criando a conta…" : "Entrando…"} />

                    <button type="submit" className="btn btn-primary btn-block" disabled={isLoading}>
                        {isRegister ? "Criar conta e entrar" : "Entrar"}
                    </button>
                </form>

                <p className="auth-switch">
                    {isRegister ? "Já tem conta?" : "Ainda não tem conta?"}{" "}
                    <button type="button" className="link" onClick={handleToggleMode}>
                        {isRegister ? "Entrar" : "Criar conta"}
                    </button>
                </p>
            </section>
        </main>
    )
}

/** Já logado? Vai direto para a lista. */
const hasSession = isTokenAlive(readToken())

if (hasSession) {
    window.location.href = HOME_PATH
}

if (!hasSession) {
    mountPage(LoginPage, { isPublic: true })
}
