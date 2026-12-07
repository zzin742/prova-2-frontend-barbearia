import AppointmentService from '../../../Services/AppointmentService.js'
import httpError from '../../../../utils/httpError.js'

/** POST /me/appointments: o dono é o usuário do token; id_user no corpo é ignorado. */
export default async function CreateMyAppointmentController(request, response) {
    try {
        return response.status(201).json(await AppointmentService.createMine(request.userId, request.body ?? {}))
    } catch (error) {
        return httpError(response, error)
    }
}
