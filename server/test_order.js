async function testOrder() {
    try {
        const res = await fetch('http://localhost:3001/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: 1,
                order_code: 'TEST-123',
                total_amount: 15.00,
                delivery_method: 'STORE',
                receiver_name: 'Test Name',
                receiver_ci: '12345678',
                receiver_phone: '04141234567',
                delivery_address: '',
                items: [
                    { id: 1, quantity: 1, price: 15.00 }
                ]
            })
        });
        const data = await res.json();
        console.log(data);
    } catch (e) {
        console.error('Fetch Error:', e);
    }
}

testOrder();
