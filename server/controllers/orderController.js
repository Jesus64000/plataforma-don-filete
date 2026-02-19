const pool = require('../config/db');

// 1. CREAR ORDEN (Se llamará desde el Checkout)
exports.createOrder = async (req, res) => {
    // Recibimos todo el paquete de datos del Checkout
    const { 
        user_id, order_code, total_amount, delivery_method, 
        receiver_name, receiver_ci, receiver_phone, delivery_address, 
        items 
    } = req.body;

    const connection = await pool.getConnection(); // Usamos transacción para seguridad

    try {
        await connection.beginTransaction();

        // A. Insertar en tabla 'orders'
        const [orderResult] = await connection.query(
            `INSERT INTO orders 
            (user_id, order_code, status, total_amount, delivery_method, receiver_name, receiver_ci, receiver_phone, delivery_address) 
            VALUES (?, ?, 'PENDING', ?, ?, ?, ?, ?, ?)`,
            [user_id, order_code, total_amount, delivery_method, receiver_name, receiver_ci, receiver_phone, delivery_address]
        );
        
        const orderId = orderResult.insertId;

        // B. Insertar en tabla 'order_items'
        // items debe ser un array: [{ product_id, quantity, price, subtotal }]
        const itemValues = items.map(item => [
            orderId, 
            item.id, // product_id
            item.quantity, 
            item.price, // unit_price_snapshot
            (item.price * item.quantity) // subtotal
        ]);

        await connection.query(
            'INSERT INTO order_items (order_id, product_id, quantity, unit_price_snapshot, subtotal) VALUES ?',
            [itemValues]
        );

        await connection.commit();
        res.status(201).json({ message: 'Orden registrada ✅', orderId });

    } catch (error) {
        await connection.rollback();
        res.status(500).json({ error: error.message });
    } finally {
        connection.release();
    }
};

// 2. OBTENER TODAS LAS ÓRDENES (Para el Admin)
exports.getAllOrders = async (req, res) => {
    try {
        const { status, search, date } = req.query;
        
        let query = `
            SELECT o.*, u.full_name as buyer_name, u.email as buyer_email, u.phone as buyer_phone
            FROM orders o
            LEFT JOIN users u ON o.user_id = u.id
            WHERE 1=1
        `;
        const params = [];

        if (status) query += " AND o.status = ?";
        if (status) params.push(status);

        if (search) query += " AND (o.order_code LIKE ? OR o.receiver_name LIKE ?)";
        if (search) params.push(`%${search}%`, `%${search}%`);

        query += " ORDER BY o.created_at DESC";

        const [rows] = await pool.query(query, params);
        res.json(rows);
    } catch (error) {
        console.error("Error en getAllOrders:", error);
        res.status(500).json({ error: error.message });
    }
};

// 2.5 OBTENER MIS ÓRDENES (Para el Cliente)
exports.getMyOrders = async (req, res) => {
    try {
        const userId = req.user.id;
        const [rows] = await pool.query(
            `SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC`,
            [userId]
        );
        res.json(rows);
    } catch (error) {
        console.error("Error en getMyOrders:", error);
        res.status(500).json({ error: error.message });
    }
};

// 3. OBTENER DETALLES DE UNA ORDEN (Items)
exports.getOrderDetails = async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await pool.query(`
            SELECT oi.*, p.name, p.image_url 
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = ?
        `, [id]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 4. CAMBIAR ESTADO
exports.updateStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body; // 'CONFIRMED', 'DELIVERED', etc.
    try {
        await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
        res.json({ message: 'Estado actualizado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
