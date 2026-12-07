import BarbershopService from '../../../Services/BarbershopService.js'
import httpError from '../../../../utils/httpError.js'

/** POST /me/barbershops: associa. Body: { "barbershopIds": [1, 3] } (ou um id só). */
export default async function AttachMyBarbershopsController(request, response) {
    try {
        const ids = request.body?.barbershopIds ?? request.body?.barbershopId
        return response.status(201).json(await BarbershopService.attachMine(request.userId, ids))
    } catch (error) {
        return httpError(response, error)
    }
}
