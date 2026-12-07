import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

/** Model da pivô da N×N usuário ↔ barbearia. */
const BarbershopClientModel = sequelize.define('BarbershopClientModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_user: { type: DataTypes.INTEGER, allowNull: false },
    id_barbershop: { type: DataTypes.INTEGER, allowNull: false }
}, {
    tableName: 'barbershop_clients',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
})

export default BarbershopClientModel
