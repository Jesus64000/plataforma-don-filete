const pool = require('./server/config/db');

async function checkColumns() {
    try {
        const [rows] = await pool.query("SHOW COLUMNS FROM products");
        console.log("Columnas en tabla products:");
        rows.forEach(row => console.log(`- ${row.Field} (${row.Type})`));
        process.exit(0);
    } catch (error) {
        console.error("Error conectando a BD:", error);
        process.exit(1);
    }
}

checkColumns();