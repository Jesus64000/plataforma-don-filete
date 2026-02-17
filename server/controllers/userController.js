const pool = require('../config/db');

exports.getAllUsers = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT id, full_name, email, role, created_at FROM users WHERE role = "CUSTOMER" ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// OBTENER MI PERFIL
exports.getMyProfile = async (req, res) => {
    try {
        // Seleccionamos tus columnas exactas
        const [rows] = await pool.query(
            'SELECT id, full_name, email, phone, identification_id, address, role FROM users WHERE id = ?', 
            [req.user.id]
        );
        
        if (rows.length === 0) return res.status(404).json({ message: 'Usuario no encontrado' });
        
        const user = rows[0];

        // TRUCO DE MAGIA: Enviamos 'identification_id' como 'ci' al frontend
        // para que coincida con el formulario que ya hiciste
        res.json({
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            phone: user.phone,
            ci: user.identification_id, // <--- AQUÍ ESTÁ EL MAPEO
            address: user.address,
            role: user.role
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ACTUALIZAR MIS DATOS
exports.updateProfile = async (req, res) => {
    // El frontend envía 'ci', pero nosotros guardamos en 'identification_id'
    const { full_name, ci, phone, address } = req.body;

    try {
        await pool.query(
            'UPDATE users SET full_name = ?, identification_id = ?, phone = ?, address = ? WHERE id = ?',
            [full_name, ci, phone, address, req.user.id]
        );
        
        // Devolvemos los datos ya actualizados y mapeados
        res.json({ 
            message: 'Perfil actualizado ✅', 
            user: { 
                id: req.user.id,
                full_name, 
                email: req.user.email, // El email no suele cambiar aquí
                phone, 
                ci, // Devolvemos ci para mantener consistencia
                address 
            } 
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
