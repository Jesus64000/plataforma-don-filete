const pool = require('./server/config/db');

async function checkColumns() {
    try {
        console.log("🔍 Verificando estructura de la tabla 'products'...");
        const [rows] = await pool.query("DESCRIBE products");
        
        const columns = rows.map(r => r.Field);
        console.log("Columnas encontradas:", columns.join(', '));

        const hasIsActive = columns.includes('is_active');
        const hasIsDeleted = columns.includes('is_deleted');

        if (hasIsActive && hasIsDeleted) {
            console.log("✅ ÉXITO: Las columnas 'is_active' y 'is_deleted' EXISTEN.");
        } else {
            console.log("❌ ERROR: Faltan columnas en la base de datos.");
            if (!hasIsActive) console.log("   - Falta: is_active");
            if (!hasIsDeleted) console.log("   - Falta: is_deleted");
            console.log("\n⚠️ Por favor, ejecuta el ALTER TABLE nuevamente en phpMyAdmin.");
        }
        process.exit(0);
    } catch (error) {
        console.error("❌ Error conectando a la BD:", error.message);
        process.exit(1);
    }
}

checkColumns();