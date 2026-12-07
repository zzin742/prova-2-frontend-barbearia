import path from 'node:path'
import { pathToFileURL } from 'node:url'
import postgres from '../../database/connections/postgres.js'
import { ensureMigrationsTable } from '../../utils/migrationUtils.js'
import { createCommand } from '../../utils/command.js'
import CONSTANTS from '../../bootstrap/config.js'

export default createCommand({
    name: 'migrate:rollback',
    description: 'Desfaz o último lote de migrations',
    handle: async () => {
        await ensureMigrationsTable(postgres)

        const { rows } = await postgres.query(
            'SELECT name FROM migrations WHERE batch = (SELECT MAX(batch) FROM migrations) ORDER BY id DESC'
        )

        for (const { name } of rows) {
            const migration = await import(pathToFileURL(path.resolve(CONSTANTS.DIR, 'database', 'migrations', name)).href)

            await postgres.query('BEGIN')

            try {
                await migration.down(postgres)
                await postgres.query('DELETE FROM migrations WHERE name = $1', [name])
                await postgres.query('COMMIT')
                console.log(`Desfeita: ${name}`)
            } catch (error) {
                await postgres.query('ROLLBACK')
                throw error
            }
        }

        console.log(rows.length === 0 ? 'Nenhuma migration para desfazer.' : 'Rollback finalizado.')
        await postgres.close()
    }
})
