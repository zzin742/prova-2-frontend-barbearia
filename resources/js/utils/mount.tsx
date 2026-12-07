import { StrictMode, type ComponentType } from "react"
import { createRoot } from "react-dom/client"
import { goToLogin, isTokenAlive, readToken } from "./authCookie"
import "../../css/app.css"

type MountOptions = { isPublic?: boolean }

/**
 * Monta a view no #root. Sem token, sem tela: toda view (menos o login) confere o cookie
 * ANTES de renderizar; ausente ou expirado, apaga e volta ao login.
 */
export const mountPage = (Page: ComponentType, { isPublic = false }: MountOptions = {}): void => {
    const root = document.getElementById("root")
    const hasSession = isTokenAlive(readToken())

    if (!isPublic && !hasSession) {
        goToLogin()
        return
    }

    if (!root) {
        return
    }

    createRoot(root).render(
        <StrictMode>
            <Page />
        </StrictMode>
    )
}
