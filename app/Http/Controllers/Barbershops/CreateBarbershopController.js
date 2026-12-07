import BarbershopService from '../../../Services/BarbershopService.js'
import httpError from '../../../../utils/httpError.js'

/** POST /barbershops: cria, responde na hora; o Service despacha o SyncElasticJob (o worker indexa). */
export default async function CreateBarbershopController(request, response) {
    try {
        return response.status(201).json(await BarbershopService.create(request.body ?? {}))
    } catch (error) {
        return httpError(response, error)
    }
}
