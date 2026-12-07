import postgres from '../../database/connections/postgres.js'
import AuthService from '../Services/AuthService.js'
import CacheService from '../Services/CacheService.js'
import { createCommand } from '../../utils/command.js'
import { users, barbershops, services, chatLines, DEMO_PASSWORD } from '../../database/seeds/data.js'

/**
 * Popula TODAS as entidades: usuários (senha com bcrypt), barbearias, a pivô N×N (clientes),
 * agendamentos (1×N) e algumas mensagens. Login de teste: jose@naregua.com.br / senha123.
 * Pode rodar de novo: limpa as tabelas antes (TRUNCATE ... RESTART IDENTITY).
 * Não indexa no Elasticsearch: depois rode o reindex (que despacha os Jobs).
 */
export default createCommand({
    name: 'seed',
    description: 'Popula usuários, barbearias, clientes (N×N), agendamentos e mensagens',
    handle: async () => {
        const hash = await AuthService.hashPassword(DEMO_PASSWORD)

        await postgres.query('BEGIN')

        try {
            await postgres.query('TRUNCATE messages, appointments, barbershop_clients, barbershops, users RESTART IDENTITY CASCADE')

            for (const user of users) {
                await postgres.query(
                    'INSERT INTO users (name, email, password, phone) VALUES ($1, $2, $3, $4)',
                    [user.name, user.email, hash, user.phone]
                )
            }

            for (const shop of barbershops) {
                await postgres.query(
                    'INSERT INTO barbershops (name, description, address, neighborhood, city, whatsapp, logo) VALUES ($1, $2, $3, $4, $5, $6, $7)',
                    [shop.name, shop.description, shop.address, shop.neighborhood, shop.city, shop.whatsapp, shop.logo]
                )
            }

            // N×N: cada cliente frequenta 2 ou 3 barbearias. As duas contas de teste dividem a sala 1 (Corte & Prosa),
            // para o chat em duas abas: José frequenta 1, 3 e 4; Rafael, 1, 2 e 5
            const fixedRooms = { 0: [1, 3, 4], 1: [1, 2, 5] }
            const clientPairs = users.flatMap((user, index) => {
                const userId = index + 1
                const count = 2 + (index % 2)
                const first = fixedRooms[index] ?? Array.from({ length: count }, (_, offset) => ((index + offset * 3) % barbershops.length) + 1)
                return first.map((shopId) => [userId, shopId])
            })

            for (const [userId, shopId] of clientPairs) {
                await postgres.query(
                    'INSERT INTO barbershop_clients (id_user, id_barbershop) VALUES ($1, $2) ON CONFLICT DO NOTHING',
                    [userId, shopId]
                )
            }

            // 1×N: agendamentos nos próximos dias, nas barbearias que o cliente frequenta
            for (const [position, [userId, shopId]] of clientPairs.entries()) {
                const day = new Date()
                day.setDate(day.getDate() + (position % 10) + 1)
                day.setHours(9 + (position % 9), position % 2 === 0 ? 0 : 30, 0, 0)

                await postgres.query(
                    'INSERT INTO appointments (id_user, id_barbershop, service, scheduled_at, notes) VALUES ($1, $2, $3, $4, $5)',
                    [userId, shopId, services[position % services.length], day.toISOString(), position % 3 === 0 ? 'Chego de moto, pode ser um pouco antes.' : null]
                )
            }

            // Mensagens: histórico inicial das salas 1, 3 e 4 (as do José)
            for (const [position, text] of chatLines.entries()) {
                const roomId = [1, 3, 4][position % 3]
                const author = clientPairs.find(([, shopId]) => shopId === roomId)?.[0] ?? 1

                await postgres.query(
                    "INSERT INTO messages (id_barbershop, id_user, text, sent_at) VALUES ($1, $2, $3, NOW() - ($4 || ' minutes')::interval)",
                    [roomId, author, text, String((chatLines.length - position) * 7)]
                )
            }

            await postgres.query('COMMIT')
        } catch (error) {
            await postgres.query('ROLLBACK')
            await postgres.close()
            throw error
        }

        // Os dados mudaram por baixo: a listagem em cache não vale mais
        await CacheService.invalidate('users')
        await CacheService.invalidate('barbershops')

        console.log(`Seed concluída: ${users.length} usuários, ${barbershops.length} barbearias, clientes, agendamentos e mensagens.`)
        console.log(`Login de teste: ${users[0].email} / ${DEMO_PASSWORD}`)
        console.log('Agora rode o reindex para o worker indexar as barbearias no Elasticsearch.')

        await postgres.close()
    }
})
