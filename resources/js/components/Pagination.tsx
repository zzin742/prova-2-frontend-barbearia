type PaginationProps = {
    page: number
    next: number | null
    total: number
    isLoading: boolean
    onChange: (page: number) => void
}

/** "Anterior" / "Próxima": a próxima depende do `next` da API (null = acabou). */
export default function Pagination({ page, next, total, isLoading, onChange }: PaginationProps) {
    const hasPrevious = page > 1
    const handlePrevious = () => onChange(page - 1)
    const handleNext = () => onChange(next ?? page)

    return (
        <div className="pagination">
            <button type="button" className="btn btn-light" disabled={!hasPrevious || isLoading} onClick={handlePrevious}>Anterior</button>
            <span className="muted">Página {page} · {total} no total</span>
            <button type="button" className="btn btn-light" disabled={next === null || isLoading} onClick={handleNext}>Próxima</button>
        </div>
    )
}
