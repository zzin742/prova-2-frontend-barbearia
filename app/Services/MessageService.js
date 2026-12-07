import MessageModel from '../Models/MessageModel.js'
import UserModel from '../Models/UserModel.js'

/** Grava a mensagem do chat. Quem chama é o SaveMessageJob (worker da fila save-message). */
async function create({ roomId, userId, text, sentAt }) {
    return MessageModel.create({
        id_barbershop: Number(roomId),
        id_user: Number(userId),
        text: String(text).slice(0, 500),
        sent_at: new Date(sentAt ?? Date.now())
    })
}

/** Últimas mensagens de uma sala, da mais antiga para a mais nova (histórico do chat e Tool do MCP). */
async function latestByRoom(roomId, limit = 30) {
    const rows = await MessageModel.findAll({
        where: { id_barbershop: Number(roomId) },
        include: [{ model: UserModel, as: 'user', attributes: ['id', 'name'] }],
        order: [['sent_at', 'DESC']],
        limit
    })

    return rows.reverse().map((row) => ({
        id: row.id,
        roomId: row.id_barbershop,
        userId: row.id_user,
        name: row.user?.name ?? 'Usuário removido',
        text: row.text,
        sentAt: new Date(row.sent_at).getTime()
    }))
}

export default { create, latestByRoom }
