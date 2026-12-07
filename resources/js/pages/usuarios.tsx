import { listUsers } from "../api/usersApi"
import { usePaginated } from "../hooks/usePaginated"
import { mountPage } from "../utils/mount"
import { formatDateTime } from "../utils/format"
import Layout from "../components/Layout"
import Table, { type Column } from "../components/Table"
import Pagination from "../components/Pagination"
import CacheBadge from "../components/CacheBadge"
import Status from "../components/Status"
import Avatar from "../components/Avatar"
import type { User } from "../types/models"

const PAGE_SIZE = 8

const columns: Column<User>[] = [
    { key: "name", header: "Cliente", render: ({ name }) => <span className="cell-person"><Avatar name={name} size={30} />{name}</span> },
    { key: "email", header: "E-mail", render: ({ email }) => email },
    { key: "phone", header: "WhatsApp", render: ({ phone }) => phone ?? <span className="muted">—</span> },
    { key: "since", header: "Cliente desde", render: ({ created_at }) => formatDateTime(created_at), className: "nowrap" }
]

/** V2 · Lista paginada (diretório de clientes), com o selo HIT/MISS do Redis. */
function UsersPage() {
    const { rows, page, next, total, cache, isLoading, error, goTo } = usePaginated<User>(
        (currentPage, signal) => listUsers(currentPage, PAGE_SIZE, signal)
    )

    return (
        <Layout current="/usuarios" title="Clientes" subtitle="Quem usa o Na Régua" actions={<CacheBadge cache={cache} />}>
            <section className="card">
                <Status isLoading={isLoading} error={error} />
                {!isLoading && !error ? <Table rows={rows} columns={columns} rowKey={({ id }) => id} /> : null}
                <Pagination page={page} next={next} total={total} isLoading={isLoading} onChange={goTo} />
            </section>
        </Layout>
    )
}

mountPage(UsersPage)
