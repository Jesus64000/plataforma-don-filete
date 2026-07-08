const pool = require('./config/db');

async function migrate() {
    try {
        console.log("⏳ Iniciando migración de Bultos y Avatares...");

        // 1. Modificar ENUM unit_type de products para incluir BULTO
        console.log("⏳ Modificando columna unit_type de la tabla products...");
        await pool.query("ALTER TABLE products MODIFY COLUMN unit_type ENUM('KG', 'UNIT', 'BULTO') NOT NULL DEFAULT 'KG'");
        console.log("✅ Columna unit_type de products modificada exitosamente (añadido 'BULTO').");

        // 2. Añadir profile_image_url a usuarios si no existe
        console.log("⏳ Verificando columna profile_image_url en la tabla users...");
        try {
            await pool.query("ALTER TABLE users ADD COLUMN profile_image_url VARCHAR(255) DEFAULT NULL");
            console.log("✅ Columna profile_image_url añadida a la tabla users.");
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') {
                console.log("✅ La columna profile_image_url ya existía en la tabla users.");
            } else {
                throw e;
            }
        }

        console.log("🎉 ¡Migración completada exitosamente en la base de datos configurada!");
    } catch (error) {
        console.error("❌ Error en la migración:", error);
    } finally {
        process.exit();
    }
}

migrate();
