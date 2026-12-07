export async function up(db) {
    await db.query(`
        CREATE TABLE barbershops (
            id SERIAL PRIMARY KEY,
            name VARCHAR(120) NOT NULL,
            description TEXT,
            address VARCHAR(255),
            neighborhood VARCHAR(120),
            city VARCHAR(120) NOT NULL DEFAULT 'Piracaia',
            whatsapp VARCHAR(20),
            logo VARCHAR(255),
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
    `)
}

export async function down(db) {
    await db.query('DROP TABLE barbershops')
}
