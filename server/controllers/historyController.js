const pool = require('../config/db');

exports.getOrderHistory = async (req, res) => {
    const { id } = req.params;

    try {
        const [rows] = await pool.query(
            `SELECT h.*, u.full_name as user_name, u.email as user_email
             FROM order_history h
             LEFT JOIN users u ON h.user_id = u.id
             WHERE h.order_id = ?
             ORDER BY h.created_at ASC`,
            [id]
        );
        res.json(rows);
    } catch (error) {
        console.error('Error fetching order history:', error);
        res.status(500).json({ error: error.message });
    }
};
