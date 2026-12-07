import type { ReactNode } from "react"
import Header from "./Header"

type LayoutProps = {
    current: string
    title: string
    subtitle?: string
    actions?: ReactNode
    children: ReactNode
}

export default function Layout({ current, title, subtitle, actions, children }: LayoutProps) {
    return (
        <>
            <Header current={current} />
            <main className="container">
                <div className="page-head">
                    <div>
                        <h1>{title}</h1>
                        {subtitle ? <p className="muted">{subtitle}</p> : null}
                    </div>
                    {actions ?? null}
                </div>
                {children}
            </main>
        </>
    )
}
