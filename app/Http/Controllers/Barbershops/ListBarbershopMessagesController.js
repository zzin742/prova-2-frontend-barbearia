import BarbershopService from '../../../Services/BarbershopService.js'
import MessageService from '../../../Services/MessageService.js'
import httpError from '../../../../utils/httpError.js'

/** GET /barbershops/:id/messages: histórico da sala. Só quem tem a N×N com a barbearia vê (senão 403). */
export default async function ListBarbershopMessagesController(request, response) {
    try {
        const roomId = Number(request.params.id)
        const isClient = await BarbershopService.isClient(request.userId, roomId)

        if (!isClient) {
            return response.status(403).json({ error: 'Você não frequenta esta barbearia' })
        }

        return response.json(await MessageService.latestByRoom(roomId))
    } catch (error) {
        return httpError(response, error)
    }
}
