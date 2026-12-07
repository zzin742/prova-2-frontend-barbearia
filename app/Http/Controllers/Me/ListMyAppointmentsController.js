import AppointmentService from '../../../Services/AppointmentService.js'
import httpError from '../../../../utils/httpError.js'

/** GET /me/appointments: os agendamentos do usuário do token. */
export default async function ListMyAppointmentsController(request, response) {
    try {
        return response.json(await AppointmentService.listMine(request.userId))
    } catch (error) {
        return httpError(response, error)
    }
}
