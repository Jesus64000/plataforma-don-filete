const mysql = require('mysql2/promise');
require('dotenv').config({ path: 'f:\\Nazariego\\plataforma-don-filete\\server\\.env' });

async function checkUsers() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        const [users] = await pool.query('SELECT id, full_name, email FROM users');
        console.log('Users in DB:', users);
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}
checkUsers();
