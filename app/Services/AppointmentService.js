import { Op } from 'sequelize'
import AppointmentModel from '../Models/AppointmentModel.js'
import BarbershopModel from '../Models/BarbershopModel.js'
import ValidationError from './ValidationError.js'

const INCLUDE_SHOP = [{ model: BarbershopModel, as: 'barbershop', attributes: ['id', 'name', 'neighborhood', 'logo'] }]

async function validate({ service, scheduled_at, id_barbershop }, { isPartial = false } = {}) {
    const isServiceChecked = !isPartial || service !== undefined
    const isDateChecked = !isPartial || scheduled_at !== undefined
    const isShopChecked = !isPartial || id_barbershop !== undefined

    if (isServiceChecked && String(service ?? '').trim().length < 2) {
        throw new ValidationError('Informe o serviço (ex.: Corte, Barba)')
    }

    if (isDateChecked && Number.isNaN(new Date(scheduled_at).getTime())) {
        throw new ValidationError('Informe data e hora válidas')
    }

    const shop = isShopChecked ? await BarbershopModel.findByPk(Number(id_barbershop)) : true

    if (!shop) {
        throw new ValidationError('Barbearia não encontrada', 404)
    }
}

const pick = ({ service, scheduled_at, notes, id_barbershop }) => ({
    ...(service !== undefined ? { service: String(service).trim() } : {}),
    ...(scheduled_at !== undefined ? { scheduled_at: new Date(scheduled_at) } : {}),
    ...(notes !== undefined ? { notes: notes || null } : {}),
    ...(id_barbershop !== undefined ? { id_barbershop: Number(id_barbershop) } : {})
})

/** O dono é sempre o usuário do token: nunca vem do corpo. */
async function findMine(userId, id) {
    const appointment = await AppointmentModel.findOne({ where: { id, id_user: userId }, include: INCLUDE_SHOP })

    if (!appointment) {
        throw new ValidationError('Agendamento não encontrado', 404)
    }

    return appointment
}

async function listMine(userId) {
    const rows = await AppointmentModel.findAll({ where: { id_user: userId }, include: INCLUDE_SHOP, order: [['scheduled_at', 'ASC']] })
    return rows.map((row) => row.toJSON())
}

async function createMine(userId, body) {
    await validate(body)
    const created = await AppointmentModel.create({ ...pick(body), id_user: userId })
    return (await findMine(userId, created.id)).toJSON()
}

async function updateMine(userId, id, body) {
    await validate(body, { isPartial: true })
    const appointment = await findMine(userId, id)
    await appointment.update(pick(body))
    return (await findMine(userId, id)).toJSON()
}

async function removeMine(userId, id) {
    const appointment = await findMine(userId, id)
    await appointment.destroy()
}

/** Para a Tool do MCP: próximos agendamentos de uma barbearia (só horário e serviço, sem dados do cliente). */
async function upcomingByBarbershop(barbershopId, limit = 10) {
    const rows = await AppointmentModel.findAll({
        where: { id_barbershop: barbershopId, scheduled_at: { [Op.gte]: new Date() } },
        include: INCLUDE_SHOP,
        order: [['scheduled_at', 'ASC']],
        limit
    })
    return rows.map((row) => row.toJSON())
}

export default { listMine, createMine, updateMine, removeMine, upcomingByBarbershop }
