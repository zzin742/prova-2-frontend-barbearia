import { createJob } from '../../utils/job.js'
import MessageService from '../Services/MessageService.js'

/**
 * Fila save-message. Disparado pelo Event chat:message: o websocket só distribui a mensagem e entrega
 * este Job; o worker grava no Postgres, fora do túnel.
 */
export default createJob({
    name: 'SaveMessageJob',
    handle: async (payload) => {
        const message = await MessageService.create(payload)
        console.log(`[save-message] mensagem ${message.id} da sala ${payload.roomId} (usuário ${payload.userId}) gravada`)
    }
})
