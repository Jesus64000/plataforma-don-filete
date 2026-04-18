const pool = require('./config/db');

async function migrate() {
    try {
        console.log("Iniciando migración de Bultos y Avatares...");

        // 1. Modificar ENUM unit_type de products para incluir BULTO
        await pool.query("ALTER TABLE products MODIFY COLUMN unit_type ENUM('KG', 'UNIT', 'BULTO') NOT NULL DEFAULT 'KG'");
        console.log("✅ Columna unit_type de products modificada (añadido BULTO)");

        // 2. Añadir profile_image_url a usuarios si no existe
        try {
            await pool.query("ALTER TABLE users ADD COLUMN profile_image_url VARCHAR(255) DEFAULT NULL");
            console.log("✅ Columna profile_image_url añadida a users");
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') {
                console.log("✅ Columna profile_image_url ya existía en users");
            } else {
                throw e;
            }
        }

        console.log("🎉 Migración completada exitosamente.");
    } catch (error) {
        console.error("❌ Error en la migración:", error);
    } finally {
        process.exit();
    }
}

migrate();
