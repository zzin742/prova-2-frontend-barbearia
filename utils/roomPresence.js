import { randomUUID } from 'node:crypto'

const HEARTBEAT_MS = 5000
const EXPIRES_MS = 15000

/**
 * Quem está online em cada sala, compartilhado entre as réplicas do websocket.
 * Cada réplica só conhece os seus sockets: publica a lista local no exchange (presence:instance) e guarda a
 * das outras; a lista de uma sala é a união de todas. Réplica que cai some sozinha (sem batimento por 15 s).
 */
export function createRoomPresence({ io, notify }) {
    const instanceId = randomUUID()
    const byInstance = new Map()
    const lastSentByRoom = new Map()

    // Lista local: [{ roomId, userId, name }] de cada socket que entrou numa sala
    const localEntries = () => [...io.sockets.sockets.values()]
        .filter((socket) => socket.data.roomId && socket.data.name)
        .map((socket) => ({ roomId: socket.data.roomId, userId: socket.data.userId, name: socket.data.name }))

    const usersOf = (roomId) => {
        const now = Date.now()
        const unique = new Map()

        for (const [id, entry] of byInstance) {
            if (now - entry.seenAt > EXPIRES_MS) {
                byInstance.delete(id)
                continue
            }

            for (const user of entry.users.filter((item) => item.roomId === roomId)) {
                unique.set(user.userId, { userId: user.userId, name: user.name })
            }
        }

        return [...unique.values()]
    }

    const rooms = () => new Set([...byInstance.values()].flatMap((entry) => entry.users.map((user) => user.roomId)))

    // Só avisa a sala quando a lista mudou de verdade (o batimento repete a mesma lista)
    const broadcastIfChanged = () => {
        const roomIds = new Set([...rooms(), ...lastSentByRoom.keys()])

        for (const roomId of roomIds) {
            const users = usersOf(roomId)
            const json = JSON.stringify(users)

            if (lastSentByRoom.get(roomId) === json) {
                continue
            }

            lastSentByRoom.set(roomId, json)
            io.to(`room:${roomId}`).emit('chat:online', { roomId, users })
        }
    }

    const publish = () => notify('presence:instance', { instance: instanceId, users: localEntries() })

    const receive = (payload) => {
        byInstance.set(payload.instance, { users: payload.users, seenAt: Date.now() })
        broadcastIfChanged()
    }

    setInterval(() => {
        publish().catch((error) => console.error('Erro ao publicar a presença:', error.message))
        broadcastIfChanged()
    }, HEARTBEAT_MS)

    return { publish, receive, usersOf }
}
