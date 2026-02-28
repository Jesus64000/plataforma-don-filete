const mysql = require('mysql2/promise');
require('dotenv').config({ path: 'f:\\Nazariego\\plataforma-don-filete\\server\\.env' });

async function checkConfig() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        const [config] = await pool.query('SELECT * FROM store_config');
        console.log('Store Config Rows:', config);
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}
checkConfig();
