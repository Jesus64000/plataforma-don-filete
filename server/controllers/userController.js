const pool = require('../config/db');

exports.getAllUsers = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT id, full_name, email, role, created_at FROM users WHERE role = "CUSTOMER" ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
