import { Command } from 'commander'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import bootstrap from './bootstrap/app.js'
import loadCommands from './utils/loadCommands.js'

/**
 * Entrypoint de comandos (container nodecommand, efêmero: docker compose run --rm).
 * Unidade de execução: Command (app/Commands). Ex.: migrate, seed, reindex.
 */
bootstrap()

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const program = new Command().name('command').description('Comandos da aplicação Na Régua')

await loadCommands(path.join(__dirname, 'app', 'Commands'), program)

await program.parseAsync(process.argv)
