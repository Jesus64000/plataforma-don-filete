const mysql = require('mysql2/promise');
require('dotenv').config();

// Mapeo seguro de variables de entorno (mismo que usamos antes)
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'db_prueba_don_filete';

async function fixDefaultValues() {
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

        console.log("Conectado. Modificando columna is_featured...");
        
        // Cambiar definición de la columna para que el valor por defecto sea 0 (TINYINT)
        await pool.query("ALTER TABLE products MODIFY COLUMN is_featured TINYINT(1) DEFAULT 0");
        
        console.log("✅ Columna 'is_featured' actualizada a DEFAULT 0.");
        
        console.log("\n✅ Base de datos actualizada correctamente.");
        await pool.end();
        process.exit(0);

    } catch (error) {
        console.error("❌ Error actualizando tabla:", error);
        if (pool) await pool.end();
        process.exit(1);
    }
}

fixDefaultValues();