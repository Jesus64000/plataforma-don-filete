const pool = require('./config/db');

const addResetColumns = async () => {
    try {
        console.log("🔄 Verifying Users table structure...");
        
        // Check if columns exist
        const [columns] = await pool.query("SHOW COLUMNS FROM users LIKE 'reset_password_token'");
        
        if (columns.length === 0) {
            console.log("✨ Adding reset token columns to users table...");
            await pool.query(`
                ALTER TABLE users 
                ADD COLUMN reset_password_token VARCHAR(255) DEFAULT NULL,
                ADD COLUMN reset_password_expires DATETIME DEFAULT NULL
            `);
            console.log("✅ Columns added successfully!");
        } else {
            console.log("ℹ️ Columns already exist. Skipping.");
        }

        process.exit(0);
    } catch (error) {
        console.error("❌ Error updating database:", error);
        process.exit(1);
    }
};

addResetColumns();