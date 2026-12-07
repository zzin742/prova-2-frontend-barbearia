import { createEvent } from '../../../utils/event.js'
import SaveMessageJob from '../../Jobs/SaveMessageJob.js'

/**
 * chat:message — publica a mensagem no exchange (todos da sala veem na hora) e despacha o SaveMessageJob
 * na fila save-message. O Event NÃO grava no banco: quem grava é o worker. Quem mandou vem do token.
 */
export default createEvent({
    name: 'chat:message',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        const text = String(payload?.text ?? '').trim().slice(0, 500)
        const isInRoom = roomId > 0 && socket.data.roomId === roomId

        if (!text || !isInRoom) {
            return
        }

        const message = { roomId, userId: socket.data.userId, name: socket.data.name, text, sentAt: Date.now() }

        await notify('chat:message', message)
        await SaveMessageJob.dispatch('save-message', { roomId, userId: message.userId, text, sentAt: message.sentAt })
    }
})
