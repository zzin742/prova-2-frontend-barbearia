import { DataTypes } from 'sequelize'
import sequelize from '../../database/connections/sequelize.js'

const BarbershopModel = sequelize.define('BarbershopModel', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    address: { type: DataTypes.STRING(255), allowNull: true },
    neighborhood: { type: DataTypes.STRING(120), allowNull: true },
    city: { type: DataTypes.STRING(120), allowNull: false, defaultValue: 'Piracaia' },
    whatsapp: { type: DataTypes.STRING(20), allowNull: true },
    logo: { type: DataTypes.STRING(255), allowNull: true }
}, {
    tableName: 'barbershops',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
})

export default BarbershopModel
