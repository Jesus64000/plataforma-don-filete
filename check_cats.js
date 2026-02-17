const pool = require('./server/config/db');

async function check() {
    try {
        const [rows] = await pool.query("SELECT * FROM product_categories WHERE name LIKE '%Combos%'");
        console.log("Combos Category:", rows);
        
        if (rows.length === 0) {
             console.log("No Combos category found. Creating one...");
             const [res] = await pool.query("INSERT INTO product_categories (name, description, icon) VALUES ('Combos Parrilleros', 'Los mejores paquetes para tu parrilla', 'GiBarbecue')");
             console.log("Created ID:", res.insertId);
        }
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

check();