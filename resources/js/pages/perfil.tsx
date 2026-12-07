import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { getMe, updateMe } from "../api/meApi"
import { useAxios } from "../hooks/useAxios"
import { getErrorMessage } from "../utils/errors"
import { mountPage } from "../utils/mount"
import Layout from "../components/Layout"
import Status from "../components/Status"
import type { User, UserUpdate } from "../types/models"

type ProfileForm = Required<Pick<User, "name" | "email">> & { phone: string; password: string }

const EMPTY: ProfileForm = { name: "", email: "", phone: "", password: "" }
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const validate = ({ name, email, password }: ProfileForm): string => {
    const problems = [
        name.trim().length >= 2 ? "" : "O nome precisa de 2 letras ou mais",
        EMAIL.test(email) ? "" : "Informe um e-mail válido",
        password === "" || password.length >= 6 ? "" : "A senha nova precisa de 6 caracteres ou mais"
    ]
    return problems.find(Boolean) ?? ""
}

/** V3 · Meu perfil: API contextual (GET/PUT /me), formulário controlado e foco com useRef. */
function ProfilePage() {
    const { data: me, isLoading, error } = useAxios<User>((signal) => getMe(signal), [])
    const [form, setForm] = useState<ProfileForm>(EMPTY)
    const [isSaving, setIsSaving] = useState<boolean>(false)
    const [formError, setFormError] = useState<string>("")
    const [success, setSuccess] = useState<string>("")
    const nameRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (!me) {
            return
        }
        const { name, email, phone } = me
        setForm({ name, email, phone: phone ?? "", password: "" })
        nameRef.current?.focus()
    }, [me])

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
        setSuccess("")
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const problem = validate(form)
        setFormError(problem)
        setSuccess("")

        if (problem) {
            nameRef.current?.focus()
            return
        }

        setIsSaving(true)
        try {
            const { password, phone, ...rest } = form
            const body: UserUpdate = { ...rest, phone: phone || null, ...(password ? { password } : {}) }
            const saved = await updateMe(body)
            setForm({ name: saved.name, email: saved.email, phone: saved.phone ?? "", password: "" })
            setSuccess("Perfil salvo.")
        } catch (err) {
            setFormError(getErrorMessage(err))
        }
        setIsSaving(false)
    }

    return (
        <Layout current="/perfil" title="Meu perfil" subtitle="Seus dados, do jeito que as barbearias veem">
            <section className="card narrow">
                <Status isLoading={isLoading} error={error} />
                {me ? (
                    <form className="form" onSubmit={handleSubmit} noValidate>
                        <label className="field">
                            <span>Nome</span>
                            <input ref={nameRef} name="name" value={form.name} onChange={handleChange} />
                        </label>
                        <label className="field">
                            <span>E-mail</span>
                            <input name="email" type="email" value={form.email} onChange={handleChange} />
                        </label>
                        <label className="field">
                            <span>WhatsApp</span>
                            <input name="phone" value={form.phone} onChange={handleChange} placeholder="11 98765-4321" />
                        </label>
                        <label className="field">
                            <span>Senha nova <small className="muted">(deixe vazio para manter)</small></span>
                            <input name="password" type="password" value={form.password} onChange={handleChange} autoComplete="new-password" />
                        </label>
                        <Status isLoading={isSaving} error={formError} success={success} loadingText="Salvando…" />
                        <button type="submit" className="btn btn-primary" disabled={isSaving}>Salvar</button>
                    </form>
                ) : null}
            </section>
        </Layout>
    )
}

mountPage(ProfilePage)
