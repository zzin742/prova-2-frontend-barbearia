import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import UserModel from '../Models/UserModel.js'
import CONSTANTS from '../../bootstrap/config.js'

export class AuthError extends Error {}

/** Confere e-mail e senha (bcrypt.compare) e devolve o JWT assinado, com expiração. */
async function login(email, password) {
    const user = await UserModel.scope('withPassword').findOne({ where: { email: String(email).toLowerCase().trim() } })

    if (!user) {
        throw new AuthError('E-mail ou senha inválidos')
    }

    const isPasswordValid = await bcrypt.compare(String(password), user.password)

    if (!isPasswordValid) {
        throw new AuthError('E-mail ou senha inválidos')
    }

    const expiresIn = CONSTANTS.JWT_EXPIRES_SECONDS
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn })

    return { token, expiresIn }
}

/**
 * Valida o token e devolve o id do usuário. Distingue ausente, expirado e inválido (a API responde 401
 * nos três, com a mensagem certa). Usado pelo AuthMiddleware e pelo handshake do websocket.
 */
function verify(token) {
    if (!token) {
        throw new AuthError('Token ausente')
    }

    try {
        const { id } = jwt.verify(token, process.env.JWT_SECRET)
        return Number(id)
    } catch (error) {
        const message = error.name === 'TokenExpiredError' ? 'Token expirado' : 'Token inválido'
        throw new AuthError(message)
    }
}

const hashPassword = (password) => bcrypt.hash(String(password), 10)

export default { login, verify, hashPassword }
