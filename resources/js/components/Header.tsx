import { clearToken, LOGIN_PATH } from "../utils/authCookie"

type NavItem = { href: string; label: string }

export const NAV_ITEMS: readonly NavItem[] = [
    { href: "/usuarios", label: "Clientes" },
    { href: "/barbearias", label: "Barbearias" },
    { href: "/busca", label: "Buscar" },
    { href: "/minhas-barbearias", label: "Frequento" },
    { href: "/agendamentos", label: "Agendamentos" },
    { href: "/chat", label: "Chat" },
    { href: "/perfil", label: "Perfil" },
    { href: "/foto", label: "Foto" }
]

type HeaderProps = { current: string }

/** O menu comum a todas as páginas, com o botão de sair (apaga o cookie e volta ao login). */
export default function Header({ current }: HeaderProps) {
    const handleLogout = () => {
        clearToken()
        window.location.href = LOGIN_PATH
    }

    return (
        <header className="topbar">
            <a className="brand" href="/usuarios">
                <img src="/img/logo.png" alt="" width={32} height={32} />
                <span>Na Régua</span>
            </a>
            <nav className="nav">
                {NAV_ITEMS.map(({ href, label }) => (
                    <a key={href} href={href} className={href === current ? "nav-link is-active" : "nav-link"}>
                        {label}
                    </a>
                ))}
            </nav>
            <button type="button" className="btn btn-ghost" onClick={handleLogout}>Sair</button>
        </header>
    )
}
