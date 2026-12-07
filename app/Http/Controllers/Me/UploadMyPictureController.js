import UserService from '../../../Services/UserService.js'
import httpError from '../../../../utils/httpError.js'
import { uploadsTotal } from '../../../../utils/metrics.js'

/** POST /me/picture (multipart/form-data, campo "image"): grava no volume e guarda o nome no usuário. */
export default async function UploadMyPictureController(request, response) {
    try {
        const user = await UserService.savePicture(request.userId, request.files.image)
        uploadsTotal.inc()
        return response.status(201).json(user)
    } catch (error) {
        return httpError(response, error)
    }
}
