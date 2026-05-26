const pool = require('./config/db');

const addVerificationColumns = async () => {
    try {
        console.log("🔄 Verificando estructura de la tabla 'users' para verificación de correo...");
        
        // Comprobar si la columna 'is_verified' ya existe
        const [columns] = await pool.query("SHOW COLUMNS FROM users LIKE 'is_verified'");
        
        if (columns.length === 0) {
            console.log("✨ Agregando columnas de verificación de correo a la tabla 'users'...");
            await pool.query(`
                ALTER TABLE users 
                ADD COLUMN is_verified TINYINT(1) DEFAULT 1,
                ADD COLUMN verification_token VARCHAR(255) DEFAULT NULL,
                ADD COLUMN verification_token_expires DATETIME DEFAULT NULL
            `);
            console.log("✅ Columnas agregadas exitosamente!");
        } else {
            console.log("ℹ️ Las columnas de verificación ya existen. Omitiendo.");
        }

        process.exit(0);
    } catch (error) {
        console.error("❌ Error al actualizar la base de datos:", error);
        process.exit(1);
    }
};

addVerificationColumns();
