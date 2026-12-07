import fs from 'node:fs/promises'
import path from 'node:path'
import UserModel from '../Models/UserModel.js'
import AuthService from './AuthService.js'
import CacheService from './CacheService.js'
import ValidationError from './ValidationError.js'
import CONSTANTS from '../../bootstrap/config.js'
import { readPage, paginated } from '../../utils/pagination.js'

const ENTITY = 'users'
const PICTURES_DIR = path.join(CONSTANTS.STORAGE_DIR, 'users')
const PUBLIC_FIELDS = ['id', 'name', 'email', 'phone', 'picture', 'created_at']
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Só o que pode sair da API: nunca a senha. */
const toPublic = (user) => {
    const { id, name, email, phone, picture, created_at } = user.toJSON()
    return { id, name, email, phone: phone ?? null, picture: picture ?? null, created_at }
}

function validate({ name, email }, { isPartial = false } = {}) {
    const isNameChecked = !isPartial || name !== undefined
    const isEmailChecked = !isPartial || email !== undefined

    if (isNameChecked && String(name ?? '').trim().length < 2) {
        throw new ValidationError('Informe o nome (2 letras ou mais)')
    }

    if (isEmailChecked && !EMAIL.test(String(email ?? ''))) {
        throw new ValidationError('Informe um e-mail válido')
    }
}

/** Cadastro público: senha com bcrypt, nunca em texto. */
async function create({ name, email, password, phone }) {
    validate({ name, email })

    if (String(password ?? '').length < 6) {
        throw new ValidationError('A senha precisa de 6 caracteres ou mais')
    }

    const isTaken = await UserModel.count({ where: { email: String(email).toLowerCase().trim() } })

    if (isTaken) {
        throw new ValidationError('Este e-mail já está cadastrado', 409)
    }

    const user = await UserModel.create({
        name: String(name).trim(),
        email: String(email).toLowerCase().trim(),
        password: await AuthService.hashPassword(password),
        phone: phone || null
    })

    await CacheService.invalidate(ENTITY)

    return toPublic(user)
}

async function findPublic(id) {
    const user = await UserModel.findByPk(id)

    if (!user) {
        throw new ValidationError('Usuário não encontrado', 404)
    }

    return toPublic(user)
}

/** PUT /me: o id vem do token. Só nome, e-mail, telefone e (opcional) senha nova. */
async function update(id, { name, email, phone, password }) {
    validate({ name, email }, { isPartial: true })

    const user = await UserModel.findByPk(id)

    if (!user) {
        throw new ValidationError('Usuário não encontrado', 404)
    }

    const isEmailChanging = email !== undefined && String(email).toLowerCase().trim() !== user.email
    const isTaken = isEmailChanging && await UserModel.count({ where: { email: String(email).toLowerCase().trim() } })

    if (isTaken) {
        throw new ValidationError('Este e-mail já está cadastrado', 409)
    }

    const changes = {
        ...(name !== undefined ? { name: String(name).trim() } : {}),
        ...(email !== undefined ? { email: String(email).toLowerCase().trim() } : {}),
        ...(phone !== undefined ? { phone: phone || null } : {}),
        ...(password ? { password: await AuthService.hashPassword(password) } : {})
    }

    await user.update(changes)
    await CacheService.invalidate(ENTITY)

    return toPublic(user)
}

/** Diretório de clientes, paginado e com cache-aside (X-Cache HIT/MISS). */
async function list(query) {
    const { page, limit, offset } = readPage(query)

    return CacheService.remember(ENTITY, `page=${page}:limit=${limit}`, async () => {
        const { rows, count } = await UserModel.findAndCountAll({
            attributes: PUBLIC_FIELDS,
            order: [['id', 'ASC']],
            limit,
            offset
        })

        return paginated({ page, limit, total: count, data: rows.map(toPublic) })
    })
}

/** Grava a foto no volume (storage/users) e guarda o nome no usuário; apaga a foto antiga. */
async function savePicture(id, file) {
    const extension = path.extname(String(file?.name ?? '')).toLowerCase()

    if (!CONSTANTS.IMAGE_EXTENSIONS.includes(extension)) {
        throw new ValidationError(`Extensão inválida. Aceitas: ${CONSTANTS.IMAGE_EXTENSIONS.join(', ')}`)
    }

    const user = await UserModel.findByPk(id)

    if (!user) {
        throw new ValidationError('Usuário não encontrado', 404)
    }

    await fs.mkdir(PICTURES_DIR, { recursive: true })

    const fileName = `user-${id}-${Date.now()}${extension}`
    await file.mv(path.join(PICTURES_DIR, fileName))

    const previous = user.picture
    await user.update({ picture: fileName })
    await CacheService.invalidate(ENTITY)

    if (previous) {
        await fs.rm(path.join(PICTURES_DIR, previous), { force: true })
    }

    return toPublic(user)
}

/** Caminho da foto no disco (para o Controller que devolve a imagem). */
async function picturePath(id) {
    const user = await UserModel.findByPk(id)
    const fileName = user?.picture ?? null

    if (!fileName) {
        throw new ValidationError('Usuário sem foto', 404)
    }

    return path.join(PICTURES_DIR, path.basename(fileName))
}

export default { create, findPublic, update, list, savePicture, picturePath, toPublic }
