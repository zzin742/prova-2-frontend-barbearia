import BarbershopService from '../../../Services/BarbershopService.js'
import httpError from '../../../../utils/httpError.js'

/** DELETE /barbershops/:id */
export default async function DeleteBarbershopController(request, response) {
    try {
        await BarbershopService.remove(Number(request.params.id))
        return response.status(204).end()
    } catch (error) {
        return httpError(response, error)
    }
}
