import path from 'node:path'
import CONSTANTS from '../../../bootstrap/config.js'

/** Upload: exige um arquivo só, no campo "image", com extensão jpg, jpeg, png, gif ou webp. */
export default function VerifyImageMiddleware(request, response, next) {
    const image = request.files?.image

    if (!image) {
        return response.status(400).json({ error: 'Envie a imagem no campo "image" (multipart/form-data)' })
    }

    if (Array.isArray(image)) {
        return response.status(400).json({ error: 'Envie só uma imagem' })
    }

    const extension = path.extname(image.name).toLowerCase()

    if (!CONSTANTS.IMAGE_EXTENSIONS.includes(extension)) {
        return response.status(400).json({ error: `Extensão inválida. Aceitas: ${CONSTANTS.IMAGE_EXTENSIONS.join(', ')}` })
    }

    return next()
}
