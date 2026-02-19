const API_URL = 'http://localhost:3001/api';

async function testAdminFlow() {
    try {
        console.log("1. Trying to register test admin user...");
        const email = "testadmin_" + Date.now() + "@example.com";
        const password = "password123";
        
        try {
            const regRes = await fetch(API_URL + "/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    full_name: "Test Admin",
                    email: email,
                    password: password,
                    role: "ADMIN"
                })
            });
            if (!regRes.ok) {
                 const txt = await regRes.text();
                 console.log("   Registration response:", txt);
            } else {
                 console.log("   User registered successfully.");
            }
        } catch (err) {
            console.log("   Registration failed (maybe user exists?):", err.message);
        }

        console.log("2. Logging in...");
        const loginRes = await fetch(API_URL + "/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        if (!loginRes.ok) {
            const txt = await loginRes.text();
            throw new Error("Login failed: " + txt);
        }
        
        const loginData = await loginRes.json();
        const token = loginData.token;
        console.log("   Login success.");
        console.log("   Role in response:", loginData.user.role);

        console.log("3. Accessing /api/dashboard...");
        try {
            const dashRes = await fetch(API_URL + "/dashboard", {
                headers: { "Authorization": "Bearer " + token }
            });
            if (!dashRes.ok) {
                const txt = await dashRes.text();
                throw new Error("Status " + dashRes.status + ": " + txt);
            }
            const dashData = await dashRes.json();
            console.log("   ✅ Dashboard access SUCCESS. Data:", dashData);
        } catch (err) {
            console.error("   ❌ Dashboard access FAILED:", err.message);
        }

        console.log("4. Accessing /api/orders...");
        try {
            const ordersRes = await fetch(API_URL + "/orders", {
                headers: { "Authorization": "Bearer " + token }
            });
            if (!ordersRes.ok) {
                const txt = await ordersRes.text();
                throw new Error("Status " + ordersRes.status + ": " + txt);
            }
            const ordersData = await ordersRes.json();
            console.log("   ✅ Orders list access SUCCESS. Count:", ordersData.length);
        } catch (err) {
            console.error("   ❌ Orders list access FAILED:", err.message);
        }

    } catch (error) {
        console.error("Global error:", error.message);
    }
}

testAdminFlow();
