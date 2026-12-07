import { Command } from 'commander'
import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Server } from 'socket.io'
import bootstrap from './bootstrap/app.js'
import loadEvents from './utils/loadEvents.js'
import { createRoomPresence } from './utils/roomPresence.js'
import { parseCookies } from './utils/cookies.js'
import rabbit from './database/connections/rabbit.js'
import AuthService from './app/Services/AuthService.js'

/**
 * Entrypoint websocket (container nodewebsocket). Unidade de execução: Event (app/Events/Chat).
 * Segura os túneis do Socket.IO e distribui pelo RabbitMQ: o Event publica no exchange fanout, cada
 * servidor tem a sua fila dinâmica ligada a ele e entrega a cópia aos clientes DELE (na sala certa).
 */
bootstrap()

const program = new Command()
program
    .option('--exchange <exchange>', 'Exchange fanout que este servidor assina', 'notifications')
    .option('--port <port>', 'Porta do servidor (só dentro da rede)', '3001')
    .parse(process.argv)

const { exchange, port } = program.opts()
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const events = await loadEvents(path.join(__dirname, 'app', 'Events'))

const httpServer = createServer()
const io = new Server(httpServer, { serveClient: false })

await rabbit.connect()

// O Event só enxerga notify: o exchange fica preso aqui
const notify = (event, payload) => rabbit.notify(exchange, event, payload)
const presence = createRoomPresence({ io, notify })

/**
 * JWT no handshake, vindo do cookie auth_token (o navegador manda sozinho, withCredentials).
 * Sem token válido a conexão nem abre. O userId fica em socket.data: o cliente nunca diz quem é.
 */
io.use((socket, next) => {
    try {
        const { auth_token: token } = parseCookies(socket.handshake.headers.cookie)
        socket.data.userId = AuthService.verify(token)
        return next()
    } catch (error) {
        return next(new Error(`Não autorizado: ${error.message}`))
    }
})

io.on('connection', (socket) => {
    console.log(`Conectado: socket ${socket.id} (usuário ${socket.data.userId})`)

    for (const event of Object.values(events)) {
        socket.on(event.name, (payload) => {
            event.handle(payload, { socket, notify, presence }).catch((error) => {
                console.error(`Erro no Event ${event.name}:`, error)
                socket.emit('chat:error', { message: 'Não foi possível processar o evento' })
            })
        })
    }

    socket.on('disconnect', () => {
        console.log(`Saiu: socket ${socket.id}`)
        presence.publish().catch((error) => console.error('Erro ao publicar a presença:', error.message))
    })
})

// Volta do exchange (fila dinâmica deste servidor): entrega só para a sala do evento
await rabbit.subscribe(exchange, (event, payload) => {
    if (event === 'presence:instance') {
        presence.receive(payload)
        return
    }

    const roomId = Number(payload?.roomId)

    if (!roomId) {
        return
    }

    io.to(`room:${roomId}`).emit(event, payload)
})

const shutdown = async () => {
    io.close()
    await rabbit.close()
    process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

httpServer.listen(Number(port), () => {
    console.log(`nodewebsocket: porta ${port}, exchange "${exchange}", ${Object.keys(events).length} Events: ${Object.keys(events).join(', ')}`)
})
