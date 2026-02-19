const axios = require('axios');

const API_URL = 'http://localhost:3001/api';

async function testAdminFlow() {
    try {
        console.log("1. Trying to register test admin user...");
        const email = `testadmin_${Date.now()}@example.com`;
        const password = 'password123';
        
        try {
            await axios.post(`${API_URL}/auth/register`, {
                full_name: 'Test Admin',
                email: email,
                password: password,
                role: 'ADMIN'
            });
            console.log("   User registered successfully.");
        } catch (err) {
            console.log("   Registration failed (maybe user exists?):", err.message);
        }

        console.log("2. Logging in...");
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: email,
            password: password
        });

        const token = loginRes.data.token;
        console.log("   Login success. Token received.");
        console.log("   Role in response:", loginRes.data.user.role);

        console.log("3. Accessing /api/dashboard...");
        try {
            const dashRes = await axios.get(`${API_URL}/dashboard`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log("   ✅ Dashboard access SUCCESS. Data:", dashRes.data);
        } catch (err) {
            console.error("   ❌ Dashboard access FAILED:", err.response ? err.response.status : err.message);
            if(err.response) console.log(err.response.data);
        }

        console.log("4. Accessing /api/orders...");
        try {
            const ordersRes = await axios.get(`${API_URL}/orders`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log("   ✅ Orders list access SUCCESS. Count:", ordersRes.data.length);
        } catch (err) {
            console.error("   ❌ Orders list access FAILED:", err.response ? err.response.status : err.message);
             if(err.response) console.log(err.response.data);
        }

    } catch (error) {
        console.error("Global error:", error.message);
        if(error.response) console.log(error.response.data);
    }
}

testAdminFlow();
