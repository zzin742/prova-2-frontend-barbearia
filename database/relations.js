import UserModel from '../app/Models/UserModel.js'
import BarbershopModel from '../app/Models/BarbershopModel.js'
import BarbershopClientModel from '../app/Models/BarbershopClientModel.js'
import AppointmentModel from '../app/Models/AppointmentModel.js'
import MessageModel from '../app/Models/MessageModel.js'

const state = { isReady: false }

export default function initRelations() {
    if (state.isReady) {
        return
    }

    state.isReady = true

    // N×N: usuário ↔ barbearia, pela pivô barbershop_clients
    UserModel.belongsToMany(BarbershopModel, { through: BarbershopClientModel, foreignKey: 'id_user', otherKey: 'id_barbershop', as: 'barbershops' })
    BarbershopModel.belongsToMany(UserModel, { through: BarbershopClientModel, foreignKey: 'id_barbershop', otherKey: 'id_user', as: 'clients' })

    // 1×N: um usuário tem muitos agendamentos; cada agendamento é numa barbearia
    UserModel.hasMany(AppointmentModel, { foreignKey: 'id_user', as: 'appointments' })
    AppointmentModel.belongsTo(UserModel, { foreignKey: 'id_user', as: 'user' })
    BarbershopModel.hasMany(AppointmentModel, { foreignKey: 'id_barbershop', as: 'appointments' })
    AppointmentModel.belongsTo(BarbershopModel, { foreignKey: 'id_barbershop', as: 'barbershop' })

    // Mensagens do chat: pertencem à sala (barbearia) e a quem mandou
    MessageModel.belongsTo(UserModel, { foreignKey: 'id_user', as: 'user' })
    MessageModel.belongsTo(BarbershopModel, { foreignKey: 'id_barbershop', as: 'barbershop' })
}
