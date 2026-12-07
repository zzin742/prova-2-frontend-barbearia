import BarbershopService from '../../../Services/BarbershopService.js'
import httpError from '../../../../utils/httpError.js'

/** GET /me/barbershops: as barbearias que o usuário frequenta (N×N). */
export default async function ListMyBarbershopsController(request, response) {
    try {
        return response.json(await BarbershopService.listMine(request.userId))
    } catch (error) {
        return httpError(response, error)
    }
}
