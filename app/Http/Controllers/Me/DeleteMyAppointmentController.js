import AppointmentService from '../../../Services/AppointmentService.js'
import httpError from '../../../../utils/httpError.js'

/** DELETE /me/appointments/:id */
export default async function DeleteMyAppointmentController(request, response) {
    try {
        await AppointmentService.removeMine(request.userId, Number(request.params.id))
        return response.status(204).end()
    } catch (error) {
        return httpError(response, error)
    }
}
