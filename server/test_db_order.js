const mysql = require('mysql2/promise');
require('dotenv').config({ path: 'f:\\Nazariego\\plataforma-don-filete\\server\\.env' });

async function simulateOrder() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Data from frontend mock
        const user_id = 1;
        const order_code = 'TEST-DB-123';
        const total_amount = 15.00;
        const delivery_method = 'STORE';
        const receiver_name = 'Test Name';
        const receiver_ci = '12345678';
        const receiver_phone = '04141234567';
        const delivery_address = 'Retiro en Tienda';

        const [config] = await connection.query('SELECT bcv_rate FROM store_config WHERE id = 1');
        const exchangeRate = config[0].bcv_rate || 1;
        const totalVes = Number(total_amount) * Number(exchangeRate);

        const [orderResult] = await connection.query(
            `INSERT INTO orders 
            (user_id, order_code, status, total_amount, exchange_rate, total_ves, delivery_method, receiver_name, receiver_ci, receiver_phone, delivery_address) 
            VALUES (?, ?, 'PENDING', ?, ?, ?, ?, ?, ?, ?, ?)`,
            [user_id, order_code, total_amount, exchangeRate, totalVes, delivery_method, receiver_name, receiver_ci, receiver_phone, delivery_address]
        );

        console.log('Insert Orders Success:', orderResult.insertId);

        const items = [ { id: 1, quantity: 1, price: 15.00 } ];
        const itemValues = items.map(item => [
            orderResult.insertId, 
            item.id,
            item.quantity, 
            item.price,
            (item.price * item.quantity)
        ]);

        await connection.query(
            'INSERT INTO order_items (order_id, product_id, quantity, unit_price_snapshot, subtotal) VALUES ?',
            [itemValues]
        );

        console.log('Insert Items Success');
        await connection.commit();
    } catch (error) {
        await connection.rollback();
        console.error('MySQL Error details:', error);
    } finally {
        connection.release();
        pool.end();
    }
}

simulateOrder();
