import { createEvent } from '../../../utils/event.js'

/** chat:typing — efêmero: só avisa a sala que alguém está digitando. Quem digita vem do token. */
export default createEvent({
    name: 'chat:typing',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        const isInRoom = roomId > 0 && socket.data.roomId === roomId

        if (!isInRoom) {
            return
        }

        await notify('chat:typing', { roomId, userId: socket.data.userId, name: socket.data.name })
    }
})
