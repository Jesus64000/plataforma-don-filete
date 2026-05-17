const mysql = require('mysql2/promise');
require('dotenv').config({ path: __dirname + '/.env' });

async function updateSchema() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        console.log('⏳ Limpiando strings vacíos en identification_id a NULL...');
        await pool.query("UPDATE users SET identification_id = NULL WHERE identification_id = ''");

        console.log('⏳ Añadiendo restricción UNIQUE a identification_id...');
        await pool.query('ALTER TABLE users ADD CONSTRAINT unique_identification_id UNIQUE (identification_id)');
        console.log('✅ Restricción UNIQUE añadida a identification_id exitosamente.');
    } catch (e) {
        if (e.code === 'ER_DUP_KEYNAME') {
            console.log('ℹ️ La restricción UNIQUE ya existe para identification_id.');
        } else if (e.code === 'ER_DUP_ENTRY') {
            console.error('❌ Error: Ya existen cédulas duplicadas en la base de datos. Por favor, limpia las cédulas duplicadas primero.');
            console.error(e.sqlMessage);
        } else {
            console.error('❌ Error al actualizar la base de datos:', e);
        }
    } finally {
        pool.end();
    }
}

updateSchema();
