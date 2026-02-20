const mysql = require('mysql2/promise');
require('dotenv').config();

// Mapeo seguro de variables de entorno
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'db_prueba_don_filete';

async function fixTable() {
    console.log(`Conectando a BD: ${DB_USER}@${DB_HOST}/${DB_NAME}`);
    
    let pool;
    try {
        pool = mysql.createPool({
            host: DB_HOST,
            user: DB_USER,
            password: DB_PASSWORD,
            database: DB_NAME,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });

        console.log("Conectado. Verificando columnas...");
        const [columns] = await pool.query("SHOW COLUMNS FROM products");
        const columnNames = columns.map(c => c.Field);
        
        console.log("Columnas actuales:", columnNames.join(', '));

        if (!columnNames.includes('is_active')) {
            console.log("⚠️ Falta columna 'is_active'. Agregando...");
            await pool.query("ALTER TABLE products ADD COLUMN is_active TINYINT(1) DEFAULT 1");
            console.log("✅ Columna 'is_active' agregada.");
        } else {
            console.log("✅ Columna 'is_active' ya existe.");
        }

        if (!columnNames.includes('is_deleted')) {
            console.log("⚠️ Falta columna 'is_deleted'. Agregando...");
            await pool.query("ALTER TABLE products ADD COLUMN is_deleted TINYINT(1) DEFAULT 0");
            console.log("✅ Columna 'is_deleted' agregada.");
        } else {
             console.log("✅ Columna 'is_deleted' ya existe.");
        }

        console.log("\n✅ Reparación completada.");
        await pool.end();
        process.exit(0);

    } catch (error) {
        console.error("❌ Error verificando/reparando tabla:", error);
        if (pool) await pool.end();
        process.exit(1);
    }
}

fixTable();