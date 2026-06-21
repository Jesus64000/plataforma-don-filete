// server/config/db.js
const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

let pool;
const connectionUri = process.env.MYSQL_URL || process.env.MYSQL_PUBLIC_URL || process.env.DATABASE_URL;

if (connectionUri) {
    // Si la URI contiene ssl, mysql2 lo procesa solo. Pero si es una URI sin query params y DB_SSL es true,
    // podemos procesarla.
    pool = mysql.createPool(connectionUri);
    console.log("🔌 Inicializando pool MySQL con Connection URI...");
} else {
    const poolConfig = {
        host: process.env.DB_HOST || process.env.MYSQLHOST || 'localhost',
        user: process.env.DB_USER || process.env.MYSQLUSER || 'root',
        password: process.env.DB_PASSWORD || process.env.MYSQLPASSWORD || '',
        database: process.env.DB_NAME || process.env.MYSQLDATABASE || 'don_filete_db',
        port: parseInt(process.env.DB_PORT || process.env.MYSQLPORT || '3306', 10),
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
    };

    if (process.env.DB_SSL === 'true') {
        poolConfig.ssl = { rejectUnauthorized: false };
    }

    pool = mysql.createPool(poolConfig);
    console.log(`🔌 Inicializando pool MySQL con variables individuales (Host: ${process.env.DB_HOST || process.env.MYSQLHOST || 'localhost'}, SSL: ${process.env.DB_SSL === 'true'})`);
}

pool.getConnection()
    .then(conn => {
        console.log("✅ Conectado exitosamente a MySQL (Don Filete DB)");
        conn.release();
    })
    .catch(err => {
        console.error("❌ Error conectando a la Base de Datos:", err);
    });

module.exports = pool;