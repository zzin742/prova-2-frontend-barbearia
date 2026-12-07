import { Op } from 'sequelize'
import BarbershopModel from '../Models/BarbershopModel.js'
import BarbershopClientModel from '../Models/BarbershopClientModel.js'
import UserModel from '../Models/UserModel.js'
import CacheService from './CacheService.js'
import ValidationError from './ValidationError.js'
import SyncElasticJob from '../Jobs/SyncElasticJob.js'
import { readPage, paginated } from '../../utils/pagination.js'

const ENTITY = 'barbershops'
const SYNC_QUEUE = 'sync-elastic'
const FIELDS = ['name', 'description', 'address', 'neighborhood', 'city', 'whatsapp', 'logo']

const pick = (body) => Object.fromEntries(
    FIELDS.filter((field) => body?.[field] !== undefined).map((field) => [field, body[field] === '' ? null : body[field]])
)

function validate(data, { isPartial = false } = {}) {
    const isNameChecked = !isPartial || data.name !== undefined

    if (isNameChecked && String(data.name ?? '').trim().length < 2) {
        throw new ValidationError('Informe o nome da barbearia')
    }
}

/**
 * Depois de toda escrita: apaga o cache da listagem e despacha o SyncElasticJob.
 * O índice NÃO é atualizado aqui: quem indexa é o worker da fila sync-elastic.
 */
async function afterWrite(id) {
    await CacheService.invalidate(ENTITY)
    await SyncElasticJob.dispatch(SYNC_QUEUE, { id })
}

async function list(query) {
    const { page, limit, offset } = readPage(query)

    return CacheService.remember(ENTITY, `page=${page}:limit=${limit}`, async () => {
        const { rows, count } = await BarbershopModel.findAndCountAll({ order: [['name', 'ASC']], limit, offset })
        return paginated({ page, limit, total: count, data: rows.map((row) => row.toJSON()) })
    })
}

async function find(id) {
    const shop = await BarbershopModel.findByPk(id)

    if (!shop) {
        throw new ValidationError('Barbearia não encontrada', 404)
    }

    return shop.toJSON()
}

async function create(body) {
    const data = pick(body)
    validate(data)

    const shop = await BarbershopModel.create({ ...data, name: String(data.name).trim(), city: data.city || 'Piracaia' })
    await afterWrite(shop.id)

    return shop.toJSON()
}

async function update(id, body) {
    const data = pick(body)
    validate(data, { isPartial: true })

    const shop = await BarbershopModel.findByPk(id)

    if (!shop) {
        throw new ValidationError('Barbearia não encontrada', 404)
    }

    await shop.update(data)
    await afterWrite(shop.id)

    return shop.toJSON()
}

async function remove(id) {
    const deleted = await BarbershopModel.destroy({ where: { id } })

    if (!deleted) {
        throw new ValidationError('Barbearia não encontrada', 404)
    }

    await afterWrite(Number(id))
}

/** Ids de todas as barbearias (o Command reindex despacha um Job por id). */
async function allIds() {
    const rows = await BarbershopModel.findAll({ attributes: ['id'], order: [['id', 'ASC']] })
    return rows.map((row) => row.id)
}

/** N×N: as barbearias que o usuário frequenta. */
async function listMine(userId) {
    const user = await UserModel.findByPk(userId, {
        include: [{ model: BarbershopModel, as: 'barbershops', through: { attributes: [] } }],
        order: [[{ model: BarbershopModel, as: 'barbershops' }, 'name', 'ASC']]
    })

    return (user?.barbershops ?? []).map((shop) => shop.toJSON())
}

/** POST /me/barbershops: associa uma ou várias barbearias (array de ids). Já associada é ignorada. */
async function attachMine(userId, ids) {
    const wanted = [...new Set((Array.isArray(ids) ? ids : [ids]).map(Number).filter((id) => id > 0))]

    if (wanted.length === 0) {
        throw new ValidationError('Envie ao menos um id de barbearia (barbershopIds)')
    }

    const existing = await BarbershopModel.count({ where: { id: { [Op.in]: wanted } } })

    if (existing !== wanted.length) {
        throw new ValidationError('Alguma barbearia enviada não existe', 404)
    }

    await BarbershopClientModel.bulkCreate(
        wanted.map((id) => ({ id_user: userId, id_barbershop: id })),
        { ignoreDuplicates: true }
    )

    return listMine(userId)
}

/** DELETE /me/barbershops/:id: desassocia. */
async function detachMine(userId, barbershopId) {
    await BarbershopClientModel.destroy({ where: { id_user: userId, id_barbershop: barbershopId } })
    return listMine(userId)
}

/** A regra da sala de chat: só entra quem tem a relação N×N com a barbearia. */
async function isClient(userId, barbershopId) {
    const count = await BarbershopClientModel.count({ where: { id_user: userId, id_barbershop: barbershopId } })
    return count > 0
}

/** Lista curta para a IA (Tool) e para os selects: sem paginação. */
async function listAll({ name } = {}) {
    const where = name ? { name: { [Op.iLike]: `%${name}%` } } : {}
    const rows = await BarbershopModel.findAll({ where, order: [['name', 'ASC']], limit: 100 })
    return rows.map((row) => row.toJSON())
}

export default { list, find, create, update, remove, allIds, listMine, attachMine, detachMine, isClient, listAll }
