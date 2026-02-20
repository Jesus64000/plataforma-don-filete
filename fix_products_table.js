const mysql = require('mysql2/promise');

async function fixTable() {
    const pool = mysql.createPool({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'db_prueba_don_filete',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
    });

    try {
        console.log("Conectando a BD...");
        const [columns] = await pool.query("SHOW COLUMNS FROM products");
        const columnNames = columns.map(c => c.Field);
        
        console.log("Columnas actuales:", columnNames.join(', '));

        const missingIsActive = !columnNames.includes('is_active');
        const missingIsDeleted = !columnNames.includes('is_deleted');

        if (missingIsActive) {
            console.log("⚠️ Falta columna 'is_active'. Agregando...");
            await pool.query("ALTER TABLE products ADD COLUMN is_active TINYINT(1) DEFAULT 1");
            console.log("✅ Columna 'is_active' agregada.");
        } else {
            console.log("ℹ️ Columna 'is_active' ya existe.");
        }

        if (missingIsDeleted) {
            console.log("⚠️ Falta columna 'is_deleted'. Agregando...");
            await pool.query("ALTER TABLE products ADD COLUMN is_deleted TINYINT(1) DEFAULT 0");
            console.log("✅ Columna 'is_deleted' agregada.");
        } else {
             console.log("ℹ️ Columna 'is_deleted' ya existe.");
        }

        console.log("\n✅ Reparación completada. Reiniciando pool...");
        await pool.end();
        process.exit(0);

    } catch (error) {
        console.error("❌ Error verificando/reparando tabla:", error);
        process.exit(1);
    }
}

fixTable();