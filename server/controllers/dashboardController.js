const pool = require('../config/db');

exports.getDashboardStats = async (req, res) => {
    try {
        const { period } = req.query;
        let dateFilter = "";
        let params = [];

        if (period) {
            const now = new Date();
            let startDate = new Date();
            
            switch(period) {
                case 'today':
                    startDate.setHours(0,0,0,0);
                    break;
                case 'yesterday':
                    startDate.setDate(startDate.getDate() - 1);
                    startDate.setHours(0,0,0,0);
                    const endDate = new Date(startDate);
                    endDate.setHours(23,59,59,999);
                    dateFilter = " AND created_at BETWEEN ? AND ?";
                    params = [startDate, endDate];
                    break;
                case 'week':
                    startDate.setDate(startDate.getDate() - 7);
                    break;
                case 'month':
                    startDate.setMonth(startDate.getMonth() - 1);
                    break;
                case '3months':
                    startDate.setMonth(startDate.getMonth() - 3);
                    break;
                case '6months':
                    startDate.setMonth(startDate.getMonth() - 6);
                    break;
                case 'year':
                    startDate.setFullYear(startDate.getFullYear() - 1);
                    break;
            }

            if (period !== 'yesterday') {
                dateFilter = " AND created_at >= ?";
                params = [startDate];
            }
        }

        // 1. Total Ventas (Filtrado por fecha)
        const [salesRes] = await pool.query(
            `SELECT SUM(total_amount) as total FROM orders WHERE status = 'COMPLETED'${dateFilter}`,
            params
        );
        const totalSales = salesRes[0].total || 0;

        // 2. Conteo Pendientes (KPI)
        const [pendingRes] = await pool.query(
            "SELECT COUNT(*) as count FROM orders WHERE status = 'PENDING'"
        );
        const pendingOrders = pendingRes[0].count;

        // 3. Conteo Stock Bajo (KPI)
        const [stockRes] = await pool.query(
            "SELECT COUNT(*) as count FROM products WHERE stock_status = 'OUT_OF_STOCK'"
        );
        const lowStock = stockRes[0].count;

        // 4. LISTA DE ATENCIÓN INMEDIATA (Activos)
        // Traemos PENDING y CONFIRMED. En cuanto sean DELIVERED o CANCELLED, desaparecen de aquí.
        const [activeOrders] = await pool.query(
            `SELECT id, order_code, receiver_name, delivery_method, status, total_amount, created_at 
             FROM orders 
             WHERE status IN ('PENDING', 'CONFIRMED') 
             ORDER BY created_at ASC` 
        );

        // 5. LISTA HISTORIAL RECIENTE (Bitácora Global)
        // Los últimos 5 pedidos cualquiera sea su estado
        const [recentOrders] = await pool.query(
            `SELECT id, order_code, receiver_name, status, total_amount, created_at 
             FROM orders 
             ORDER BY created_at DESC LIMIT 5`
        );

        res.json({
            totalSales,
            pendingOrders,
            lowStock,
            activeOrders, // <--- Nueva lista
            recentOrders
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener estadísticas' });
    }
};