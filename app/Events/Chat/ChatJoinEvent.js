import { createEvent } from '../../../utils/event.js'
import BarbershopService from '../../Services/BarbershopService.js'
import UserService from '../../Services/UserService.js'

/**
 * chat:join — entra na sala de uma barbearia. Só entra quem tem a relação N×N (cliente da barbearia):
 * a regra é conferida pelo Service, com o userId do token (socket.data), nunca pelo que o cliente afirma.
 * Não grava nada. Todos da sala recebem a lista de quem está online (pela presença).
 */
export default createEvent({
    name: 'chat:join',
    handle: async (payload, { socket, notify, presence }) => {
        const roomId = Number(payload?.roomId)

        if (!roomId) {
            return
        }

        const isClient = await BarbershopService.isClient(socket.data.userId, roomId)

        if (!isClient) {
            socket.emit('chat:error', { message: 'Você só entra na sala de uma barbearia que frequenta' })
            return
        }

        const previousRoom = socket.data.roomId

        if (previousRoom) {
            await socket.leave(`room:${previousRoom}`)
        }

        const user = await UserService.findPublic(socket.data.userId)

        socket.data.roomId = roomId
        socket.data.name = user.name
        await socket.join(`room:${roomId}`)

        socket.emit('chat:joined', { roomId, userId: user.id, name: user.name })
        await presence.publish()
        await notify('chat:notice', { roomId, text: `${user.name} entrou na sala`, sentAt: Date.now() })
    }
})
