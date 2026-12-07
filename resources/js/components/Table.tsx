import type { ReactNode } from "react"

export type Column<T> = {
    key: string
    header: string
    render: (row: T) => ReactNode
    className?: string
}

type TableProps<T> = {
    rows: T[]
    columns: Column<T>[]
    rowKey: (row: T) => number | string
    empty?: string
}

/** Tabela GENÉRICA: as colunas sabem renderizar o tipo T da linha. */
export default function Table<T>({ rows, columns, rowKey, empty = "Nada por aqui ainda." }: TableProps<T>) {
    if (rows.length === 0) {
        return <p className="empty">{empty}</p>
    }

    return (
        <div className="table-wrap">
            <table className="table">
                <thead>
                    <tr>
                        {columns.map(({ key, header, className }) => <th key={key} className={className}>{header}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr key={rowKey(row)}>
                            {columns.map(({ key, render, className }) => <td key={key} className={className}>{render(row)}</td>)}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
