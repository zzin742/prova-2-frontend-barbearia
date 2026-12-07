import AppointmentService from '../../../Services/AppointmentService.js'
import httpError from '../../../../utils/httpError.js'

/** PUT /me/appointments/:id: só altera se o agendamento for do usuário do token (senão 404). */
export default async function UpdateMyAppointmentController(request, response) {
    try {
        return response.json(await AppointmentService.updateMine(request.userId, Number(request.params.id), request.body ?? {}))
    } catch (error) {
        return httpError(response, error)
    }
}
