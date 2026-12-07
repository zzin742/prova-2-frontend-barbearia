import UserService from '../../../Services/UserService.js'
import httpError from '../../../../utils/httpError.js'

/**
 * GET /me/picture: devolve o arquivo da foto. A rota exige o cookie, e <img src> não manda cabeçalho:
 * a view baixa com o Axios (responseType: "blob") e mostra com URL.createObjectURL.
 */
export default async function GetMyPictureController(request, response) {
    try {
        const filePath = await UserService.picturePath(request.userId)
        response.set('Cache-Control', 'private, no-store')
        return response.sendFile(filePath, (error) => {
            if (!error || response.headersSent) {
                return
            }
            response.status(404).json({ error: 'Arquivo da foto não encontrado' })
        })
    } catch (error) {
        return httpError(response, error)
    }
}
