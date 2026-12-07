import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

const AppointmentModel = sequelize.define('AppointmentModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_user: { type: DataTypes.INTEGER, allowNull: false },
    id_barbershop: { type: DataTypes.INTEGER, allowNull: false },
    service: { type: DataTypes.STRING(120), allowNull: false },
    scheduled_at: { type: DataTypes.DATE, allowNull: false },
    notes: { type: DataTypes.TEXT, allowNull: true }
}, {
    tableName: 'appointments',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
})

export default AppointmentModel
