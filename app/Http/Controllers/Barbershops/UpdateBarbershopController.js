import BarbershopService from '../../../Services/BarbershopService.js'
import httpError from '../../../../utils/httpError.js'

/** PUT /barbershops/:id */
export default async function UpdateBarbershopController(request, response) {
    try {
        return response.json(await BarbershopService.update(Number(request.params.id), request.body ?? {}))
    } catch (error) {
        return httpError(response, error)
    }
}
