const mysql = require('mysql2/promise');
require('dotenv').config({ path: 'f:\\Nazariego\\plataforma-don-filete\\server\\.env' });

async function checkUnits() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        const [rows] = await pool.query('SELECT DISTINCT unit_type FROM products');
        console.log('Distinct unit types in DB:', rows);
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}
checkUnits();
