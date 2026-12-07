import BarbershopService from '../../../Services/BarbershopService.js'
import httpError from '../../../../utils/httpError.js'

/** GET /barbershops/:id */
export default async function GetBarbershopController(request, response) {
    try {
        return response.json(await BarbershopService.find(Number(request.params.id)))
    } catch (error) {
        return httpError(response, error)
    }
}
