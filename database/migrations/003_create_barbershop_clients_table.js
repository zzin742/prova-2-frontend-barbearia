// Pivô da N×N: um cliente frequenta várias barbearias e uma barbearia tem vários clientes.
// É essa relação que libera a entrada na sala de chat da barbearia.
export async function up(db) {
    await db.query(`
        CREATE TABLE barbershop_clients (
            id SERIAL PRIMARY KEY,
            id_user INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            id_barbershop INTEGER NOT NULL REFERENCES barbershops(id) ON DELETE CASCADE,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            UNIQUE (id_user, id_barbershop)
        )
    `)
}

export async function down(db) {
    await db.query('DROP TABLE barbershop_clients')
}
