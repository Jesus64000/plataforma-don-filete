const pool = require('../config/db');

exports.getDashboardStats = async (req, res) => {
    try {
        const { period } = req.query;
        let dateFilter = "";
        let params = [];

        if (period) {
            let startDate = new Date();
            startDate.setHours(0,0,0,0);
            
            switch(period) {
                case 'today':
                    // startDate ya es hoy 00:00
                    dateFilter = " AND created_at >= ?";
                    params = [startDate];
                    break;
                case 'yesterday':
                    startDate.setDate(startDate.getDate() - 1);
                    const endDate = new Date(startDate);
                    endDate.setHours(23,59,59,999);
                    dateFilter = " AND created_at BETWEEN ? AND ?";
                    params = [startDate, endDate];
                    break;
                case 'week':
                    startDate.setDate(startDate.getDate() - 7);
                    dateFilter = " AND created_at >= ?";
                    params = [startDate];
                    break;
                case 'month':
                    startDate.setMonth(startDate.getMonth() - 1);
                    dateFilter = " AND created_at >= ?";
                    params = [startDate];
                    break;
                case 'year':
                    startDate.setFullYear(startDate.getFullYear() - 1);
                    dateFilter = " AND created_at >= ?";
                    params = [startDate];
                    break;
            }
        }

        // 1. Total Ventas (Filtrado por fecha)
        const [salesRes] = await pool.query(
            `SELECT SUM(total_amount) as total FROM orders WHERE status = 'COMPLETED'${dateFilter}`,
            params
        );
        const totalSales = salesRes[0].total || 0;

        // 2. Conteo Pendientes (KPI)
        const userId = req.user.id;
        const userRole = req.user.role ? req.user.role.toUpperCase() : '';
        const isAdmin = userRole === 'ADMIN' || userRole === 'OWNER';

        let pendingQuery = "SELECT COUNT(*) as count FROM orders WHERE status = 'PENDING'";
        let pendingParams = [];
        if (!isAdmin) {
            pendingQuery += " AND (assigned_to IS NULL OR assigned_to = ?)";
            pendingParams.push(userId);
        }

        const [pendingRes] = await pool.query(pendingQuery, pendingParams);
        const pendingOrders = pendingRes[0].count; // MySQL devuelve BigInt a veces, cuidado

        // 3. Conteo Stock Bajo (KPI)
        const [stockRes] = await pool.query(
            "SELECT COUNT(*) as count FROM products WHERE stock_status = 'OUT_OF_STOCK'"
        );
        const lowStock = stockRes[0].count;

        // 4. LISTA DE ATENCIÓN INMEDIATA (Activos)
        // Traemos PENDING y CONFIRMED.
        const [activeOrders] = await pool.query(
            `SELECT o.*, 
                    u.full_name as buyer_name, u.email as buyer_email, u.phone as buyer_phone,
                    emp.full_name as handler_name
             FROM orders o
             LEFT JOIN users u ON o.user_id = u.id
             LEFT JOIN users emp ON o.assigned_to = emp.id
             WHERE o.status IN ('PENDING', 'CONFIRMED') 
             ORDER BY o.created_at ASC` 
        );

        // 5. LISTA HISTORIAL RECIENTE (Bitácora Global)
        const [recentOrders] = await pool.query(
            `SELECT o.*, u.full_name as buyer_name, u.email as buyer_email, u.phone as buyer_phone
             FROM orders o
             LEFT JOIN users u ON o.user_id = u.id
             ORDER BY o.created_at DESC 
             LIMIT 5`
        );

        res.json({
            totalSales,
            pendingOrders,
            lowStock,
            activeOrders,
            recentOrders
        });

    } catch (error) {
        console.error("Dashboard Error:", error);
        res.status(500).json({ error: error.message });
    }
};