import BarbershopService from '../../../Services/BarbershopService.js'
import httpError from '../../../../utils/httpError.js'

/** DELETE /me/barbershops/:id: desassocia. */
export default async function DetachMyBarbershopController(request, response) {
    try {
        return response.json(await BarbershopService.detachMine(request.userId, Number(request.params.id)))
    } catch (error) {
        return httpError(response, error)
    }
}
