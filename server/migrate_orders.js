require('dotenv').config();
const db = require('./config/db');

async function run() {
    try {
        await db.query(`ALTER TABLE orders ADD COLUMN exchange_rate DECIMAL(10, 4) DEFAULT 1.0000;`);
        console.log("Columna exchange_rate agregada");
    } catch(e) {
        console.log("Ignorando error si ya existe exchange_rate: ", e.message);
    }
    try {
        await db.query(`ALTER TABLE orders ADD COLUMN total_ves DECIMAL(10, 2) DEFAULT 0.00;`);
        console.log("Columna total_ves agregada");
    } catch(e) {
        console.log("Ignorando error si ya existe total_ves: ", e.message);
    }
    process.exit(0);
}

run();
