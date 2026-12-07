import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import postgres from '../../database/connections/postgres.js'
import { ensureMigrationsTable, getExecutedMigrations } from '../../utils/migrationUtils.js'
import { createCommand } from '../../utils/command.js'
import CONSTANTS from '../../bootstrap/config.js'

/** Cria as tabelas de todas as entidades (users, barbershops, pivô barbershop_clients, appointments, messages). */
export default createCommand({
    name: 'migrate',
    description: 'Executa as migrations pendentes (todas as tabelas, inclusive a pivô e a de mensagens)',
    handle: async () => {
        await ensureMigrationsTable(postgres)

        const folder = path.resolve(CONSTANTS.DIR, 'database', 'migrations')
        const files = (await fs.readdir(folder)).filter((file) => file.endsWith('.js')).sort()
        const executed = (await getExecutedMigrations(postgres)).rows.map((row) => row.name)
        const pending = files.filter((file) => !executed.includes(file))

        if (pending.length === 0) {
            console.log('Nenhuma migration pendente.')
            await postgres.close()
            return
        }

        const { rows } = await postgres.query('SELECT COALESCE(MAX(batch), 0) + 1 AS next FROM migrations')
        const batch = rows[0].next

        for (const file of pending) {
            const migration = await import(pathToFileURL(path.join(folder, file)).href)

            await postgres.query('BEGIN')

            try {
                await migration.up(postgres)
                await postgres.query('INSERT INTO migrations (name, batch) VALUES ($1, $2)', [file, batch])
                await postgres.query('COMMIT')
                console.log(`Executada: ${file}`)
            } catch (error) {
                await postgres.query('ROLLBACK')
                throw error
            }
        }

        console.log('Migrations finalizadas.')
        await postgres.close()
    }
})
