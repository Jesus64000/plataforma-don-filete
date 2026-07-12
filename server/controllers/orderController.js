const pool = require('../config/db');

const translateStatus = (status) => {
    switch (status) {
        case 'PENDING': return 'PENDIENTE';
        case 'CONFIRMED': return 'CONFIRMADO';
        case 'COMPLETED': return 'ENTREGADO';
        case 'CANCELLED': return 'CANCELADO';
        default: return status;
    }
};

// 1. CREAR ORDEN (Se llamará desde el Checkout)
exports.createOrder = async (req, res) => {
    // Obtenemos el user_id de forma segura desde el token validado
    const user_id = req.user.id;
    
    // Recibimos el resto del paquete de datos del Checkout
    const { 
        order_code, total_amount, delivery_method, 
        receiver_name, receiver_ci, receiver_phone, delivery_address, 
        items 
    } = req.body;

    const connection = await pool.getConnection(); // Usamos transacción para seguridad

    try {
        await connection.beginTransaction();

        // 1. Buscamos la tasa del día EXACTA en este segundo
        const [config] = await connection.query('SELECT bcv_rate FROM store_config WHERE id = 1');
        const exchangeRate = config[0].bcv_rate || 1;
        
        // 2. Calculamos el total en Bolívares
        const totalVes = Number(total_amount) * Number(exchangeRate);

        // A. Insertar en tabla 'orders' incluyendo la Fotografía Financiera
        const [orderResult] = await connection.query(
            `INSERT INTO orders 
            (user_id, order_code, status, total_amount, exchange_rate, total_ves, delivery_method, receiver_name, receiver_ci, receiver_phone, delivery_address) 
            VALUES (?, ?, 'PENDING', ?, ?, ?, ?, ?, ?, ?, ?)`,
            [user_id, order_code, total_amount, exchangeRate, totalVes, delivery_method, receiver_name, receiver_ci, receiver_phone, delivery_address]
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

        // C. Registrar en la bitácora de historial
        await connection.query(
            'INSERT INTO order_history (order_id, user_id, action, description) VALUES (?, ?, "CREACION", ?)',
            [orderId, user_id, `Pedido registrado por el cliente ${receiver_name}`]
        );

        await connection.commit();
        res.status(201).json({ message: 'Orden registrada ✅', orderId });

    } catch (error) {
        await connection.rollback();
        console.error("Error al crear la orden en el servidor:", error);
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
            SELECT o.*, 
                   u.full_name as buyer_name, u.email as buyer_email, u.phone as buyer_phone,
                   emp.full_name as handler_name, emp.role as handler_role
            FROM orders o
            LEFT JOIN users u ON o.user_id = u.id
            LEFT JOIN users emp ON o.assigned_to = emp.id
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
            SELECT oi.*, oi.unit_price_snapshot AS price, p.name, p.image_url, p.unit_type 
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
    const { status } = req.body; // 'CONFIRMED', 'COMPLETED', 'CANCELLED', etc.
    const userId = req.user.id;
    const userName = req.user.full_name || 'Personal';

    try {
        // 1. Obtener datos actuales del pedido
        const [orderRows] = await pool.query('SELECT status, assigned_to, order_code FROM orders WHERE id = ?', [id]);
        if (orderRows.length === 0) {
            return res.status(404).json({ message: 'Pedido no encontrado.' });
        }
        const order = orderRows[0];
        const oldStatus = order.status;
        let assignedTo = order.assigned_to;

        // 2. Si no está asignado y se está confirmando o completando, auto-asignar al usuario actual
        if (!assignedTo && (status === 'CONFIRMED' || status === 'COMPLETED')) {
            assignedTo = userId;
            await pool.query('UPDATE orders SET status = ?, assigned_to = ? WHERE id = ?', [status, userId, id]);
            
            // Registrar asignación implícita
            await pool.query(
                'INSERT INTO order_history (order_id, user_id, action, description) VALUES (?, ?, ?, ?)',
                [id, userId, 'ASIGNACION', `Asignado automáticamente al cambiar estado a ${translateStatus(status)}`]
            );
        } else {
            await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
        }

        // 3. Registrar el cambio de estado en la bitácora de historial
        await pool.query(
            'INSERT INTO order_history (order_id, user_id, action, description) VALUES (?, ?, ?, ?)',
            [id, userId, 'CAMBIO_ESTADO', `Estado actualizado de ${translateStatus(oldStatus)} a ${translateStatus(status)}`]
        );

        res.json({ message: 'Estado del pedido actualizado.' });
    } catch (error) {
        console.error('Error in updateStatus:', error);
        res.status(500).json({ error: error.message });
    }
};

// 5. TOMAR PEDIDO (Empleado reclama un pedido)
exports.claimOrder = async (req, res) => {
    const { id } = req.params;
    const employeeId = req.user.id;
    const employeeRole = req.user.role ? req.user.role.toUpperCase() : '';

    if (employeeRole !== 'EMPLOYEE' && employeeRole !== 'ADMIN' && employeeRole !== 'OWNER') {
        return res.status(403).json({ message: 'Solo el personal autorizado puede tomar pedidos.' });
    }

    try {
        // 1. Verificar si el empleado ya posee 2 pedidos en proceso (PENDING o CONFIRMED)
        const [activeCountRows] = await pool.query(
            `SELECT COUNT(id) AS active_count 
             FROM orders 
             WHERE assigned_to = ? AND status IN ('PENDING', 'CONFIRMED')`,
            [employeeId]
        );

        if (activeCountRows[0].active_count >= 2) {
            return res.status(400).json({ 
                message: 'Ya tienes 2 pedidos activos en preparación. Completa o entrega tus pedidos antes de tomar uno nuevo.' 
            });
        }

        // 2. Verificar que el pedido esté libre y pendiente
        const [orderRows] = await pool.query('SELECT status, assigned_to, order_code FROM orders WHERE id = ?', [id]);
        if (orderRows.length === 0) {
            return res.status(404).json({ message: 'Pedido no encontrado.' });
        }

        const order = orderRows[0];
        if (order.assigned_to !== null) {
            return res.status(400).json({ message: `El pedido ${order.order_code} ya está siendo atendido por otro empleado.` });
        }
        if (order.status !== 'PENDING') {
            return res.status(400).json({ message: `El pedido ${order.order_code} ya no está pendiente (estado actual: ${order.status}).` });
        }

        // 3. Asignar pedido y cambiar estado a CONFIRMED
        await pool.query(
            'UPDATE orders SET assigned_to = ?, status = ? WHERE id = ?',
            [employeeId, 'CONFIRMED', id]
        );

        // Registrar en la bitácora
        const employeeName = req.user.full_name || 'Empleado';
        await pool.query(
            'INSERT INTO order_history (order_id, user_id, action, description) VALUES (?, ?, ?, ?)',
            [id, employeeId, 'ASIGNACION', `Tomado para preparación por ${employeeName}`]
        );
        await pool.query(
            'INSERT INTO order_history (order_id, user_id, action, description) VALUES (?, ?, ?, ?)',
            [id, employeeId, 'CAMBIO_ESTADO', `Estado actualizado de PENDIENTE a CONFIRMADO`]
        );

        res.json({ message: 'Pedido asignado con éxito. ¡A preparar! 🥩' });

    } catch (error) {
        console.error("Error en claimOrder:", error);
        res.status(500).json({ error: error.message });
    }
};

// 6. LIBERAR PEDIDO (Revertir asignación)
exports.releaseOrder = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role ? req.user.role.toUpperCase() : '';

    try {
        const [orderRows] = await pool.query('SELECT status, assigned_to, order_code FROM orders WHERE id = ?', [id]);
        if (orderRows.length === 0) {
            return res.status(404).json({ message: 'Pedido no encontrado.' });
        }

        const order = orderRows[0];
        
        // Verificar permisos: solo el empleado asignado o un Administrador/Dueño puede liberar
        const isAssignedEmployee = order.assigned_to === userId;
        const isAdmin = userRole === 'ADMIN' || userRole === 'OWNER';

        if (!isAssignedEmployee && !isAdmin) {
            return res.status(403).json({ message: 'No tienes permiso para liberar este pedido.' });
        }

        // Restablecer asignación y devolver el estado a PENDING si estaba CONFIRMED
        const nextStatus = order.status === 'CONFIRMED' ? 'PENDING' : order.status;

        await pool.query(
            'UPDATE orders SET assigned_to = NULL, status = ? WHERE id = ?',
            [nextStatus, id]
        );

        // Registrar en la bitácora
        const userName = req.user.full_name || 'Personal';
        await pool.query(
            'INSERT INTO order_history (order_id, user_id, action, description) VALUES (?, ?, ?, ?)',
            [id, userId, 'LIBERACION', `Liberado por ${userName}`]
        );

        if (order.status !== nextStatus) {
            await pool.query(
                'INSERT INTO order_history (order_id, user_id, action, description) VALUES (?, ?, ?, ?)',
                [id, userId, 'CAMBIO_ESTADO', `Estado actualizado de ${translateStatus(order.status)} a ${translateStatus(nextStatus)}`]
            );
        }

        res.json({ message: 'Pedido liberado correctamente. Volverá a estar disponible para el equipo. 🔓' });

    } catch (error) {
        console.error("Error en releaseOrder:", error);
        res.status(500).json({ error: error.message });
    }
};
