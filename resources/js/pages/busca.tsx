import { useState, type ChangeEvent } from "react"
import { searchBarbershops } from "../api/barbershopsApi"
import { useAxios } from "../hooks/useAxios"
import { useDebounce } from "../hooks/useDebounce"
import { mountPage } from "../utils/mount"
import Layout from "../components/Layout"
import Status from "../components/Status"
import type { BarbershopHit, Paginated } from "../types/models"

const EMPTY: Paginated<BarbershopHit> = { page: 1, limit: 10, total: 0, next: null, data: [] }
const SUGGESTIONS = ["navalha", "centro", "degrade", "bigode", "barbr"] as const

/** V8 · Busca no Elasticsearch: espera 300 ms depois da última tecla e cancela a busca anterior. */
function SearchPage() {
    const [query, setQuery] = useState<string>("")
    const debounced = useDebounce(query.trim(), 300)

    const { data, isLoading, error } = useAxios<Paginated<BarbershopHit>>(
        (signal) => debounced ? searchBarbershops(debounced, 1, signal) : Promise.resolve(EMPTY),
        [debounced]
    )

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value)
    const handleSuggestion = (text: string) => () => setQuery(text)

    const results = data?.data ?? []
    const isTyping = query.trim() !== debounced

    return (
        <Layout current="/busca" title="Buscar barbearia" subtitle="Pelo nome, bairro, cidade ou descrição. Erro de digitação tudo bem.">
            <section className="card">
                <input className="search" type="search" value={query} onChange={handleChange} placeholder="Ex.: navalha, centro, degradê…" autoFocus />
                <div className="chips">
                    {SUGGESTIONS.map((text) => <button key={text} type="button" className="chip" onClick={handleSuggestion(text)}>{text}</button>)}
                </div>
            </section>

            <Status isLoading={isLoading || isTyping} error={error} loadingText="Buscando…" />

            {!isLoading && !isTyping && debounced ? (
                <p className="muted">{data?.total ?? 0} resultado{data?.total === 1 ? "" : "s"} para “{debounced}”</p>
            ) : null}

            <ul className="results">
                {results.map(({ id, name, description, neighborhood, city, address, logo, score }) => (
                    <li key={id} className="card result">
                        <img className="shop-logo" src={logo ?? "/img/logo.png"} alt="" width={56} height={56} />
                        <div className="grow">
                            <strong>{name}</strong>
                            <div className="muted small">{[address, neighborhood, city].filter(Boolean).join(" · ")}</div>
                            {description ? <p className="small">{description}</p> : null}
                        </div>
                        <span className="score" title="Relevância (score do Elasticsearch)">{score.toFixed(1)}</span>
                    </li>
                ))}
            </ul>
        </Layout>
    )
}

mountPage(SearchPage)
