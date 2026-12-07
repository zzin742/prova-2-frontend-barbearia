// 1×N: um usuário tem muitos agendamentos (id_user). Cada agendamento é numa barbearia (id_barbershop).
export async function up(db) {
    await db.query(`
        CREATE TABLE appointments (
            id SERIAL PRIMARY KEY,
            id_user INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            id_barbershop INTEGER NOT NULL REFERENCES barbershops(id) ON DELETE CASCADE,
            service VARCHAR(120) NOT NULL,
            scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
            notes TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
    `)
}

export async function down(db) {
    await db.query('DROP TABLE appointments')
}
