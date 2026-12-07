import { Command } from 'commander'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import bootstrap from './bootstrap/app.js'
import loadJobs from './utils/loadJobs.js'
import rabbit from './database/connections/rabbit.js'

/**
 * Entrypoint worker (um container por fila). Unidade de execução: Job (app/Jobs).
 * Consome UMA fila (--queue) e roda o Job pedido em cada mensagem { job, payload }.
 */
bootstrap()

const program = new Command()
program.option('--queue <queue>', 'Fila do RabbitMQ que este worker consome', 'default').parse(process.argv)

const { queue } = program.opts()
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const jobs = await loadJobs(path.join(__dirname, 'app', 'Jobs'))

const shutdown = async () => {
    await rabbit.close()
    process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

await rabbit.connect()

console.log(`nodeworker: fila "${queue}", Jobs conhecidos: ${Object.keys(jobs).join(', ')}`)

await rabbit.consume(queue, async (message) => {
    const parsed = (() => {
        try {
            return JSON.parse(message.content.toString())
        } catch {
            return null
        }
    })()

    const job = jobs[parsed?.job]

    if (!job) {
        console.error(`[${queue}] mensagem sem Job conhecido: ${parsed?.job ?? 'ilegível'}`)
        return
    }

    try {
        await job.handle(parsed.payload ?? {})
        console.log(`[${queue}] Job executado: ${job.name}`)
    } catch (error) {
        console.error(`[${queue}] Erro no Job ${job.name}:`, error.message)
    }
})
