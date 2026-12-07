// Mensagens do chat da sala (uma sala por barbearia). Quem grava é o SaveMessageJob, nunca o websocket.
export async function up(db) {
    await db.query(`
        CREATE TABLE messages (
            id SERIAL PRIMARY KEY,
            id_barbershop INTEGER NOT NULL REFERENCES barbershops(id) ON DELETE CASCADE,
            id_user INTEGER REFERENCES users(id) ON DELETE SET NULL,
            text TEXT NOT NULL,
            sent_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    `)
}

export async function down(db) {
    await db.query('DROP TABLE messages')
}
