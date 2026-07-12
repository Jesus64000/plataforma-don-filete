const pool = require('../config/db');
const bcrypt = require('bcryptjs');

exports.getAllUsers = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT id, full_name, email, role, created_at, identification_id, phone, profile_image_url FROM users WHERE role = "CUSTOMER" ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// OBTENER DETALLES DE USUARIO (ADMIN)
exports.getUserDetails = async (req, res) => {
    const { id } = req.params;
    try {
        // 1. Datos del usuario
        const [users] = await pool.query(
            'SELECT id, full_name, email, phone, identification_id as ci, address, role, created_at, profile_image_url FROM users WHERE id = ?', 
            [id]
        );
        
        if (users.length === 0) return res.status(404).json({ message: 'Usuario no encontrado' });
        const user = users[0];

        // 2. Pedidos del usuario
        const [orders] = await pool.query(
            'SELECT id, order_code, status, total_amount, created_at FROM orders WHERE user_id = ? ORDER BY created_at DESC',
            [id]
        );

        res.json({ ...user, orders });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};

// --- GESTIÓN DE EMPLEADOS ---

// LISTAR EMPLEADOS
exports.getEmployees = async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT id, full_name, email, role, created_at, profile_image_url FROM users WHERE role IN ('ADMIN', 'EMPLOYEE') ORDER BY created_at DESC"
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const validateCorporateEmail = (email) => {
    if (!email) return 'El correo electrónico es obligatorio';
    if (!email.toLowerCase().endsWith('@donfilete.com')) {
        return 'El correo del empleado debe pertenecer al dominio corporativo @donfilete.com';
    }
    const parts = email.split('@');
    if (parts.length !== 2) {
        return 'El correo corporativo no es válido';
    }
    const localPart = parts[0];
    const localPartRegex = /^[a-zA-Z0-9._-]+$/;
    if (!localPartRegex.test(localPart)) {
        return 'El nombre de usuario del correo corporativo contiene caracteres no válidos (solo se permiten letras, números, puntos, guiones y guiones bajos)';
    }
    return null;
};

// CREAR EMPLEADO
exports.createEmployee = async (req, res) => {
    const { full_name, email, password, role } = req.body;

    const emailError = validateCorporateEmail(email);
    if (emailError) {
        return res.status(400).json({ message: emailError });
    }

    if (!['ADMIN', 'EMPLOYEE'].includes(role)) {
        return res.status(400).json({ message: 'Rol inválido' });
    }

    try {
        // Verificar existencia
        const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) return res.status(400).json({ message: 'El correo ya está registrado' });

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);

        await pool.query(
            'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [full_name, email, hash, role]
        );

        res.status(201).json({ message: 'Empleado creado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ACTUALIZAR EMPLEADO
exports.updateEmployee = async (req, res) => {
    const { id } = req.params;
    const { full_name, email, role, password } = req.body;

    const emailError = validateCorporateEmail(email);
    if (emailError) {
        return res.status(400).json({ message: emailError });
    }

    try {
        let query = 'UPDATE users SET full_name = ?, email = ?, role = ?';
        let params = [full_name, email, role];

        if (password && password.trim() !== '') {
            const salt = await bcrypt.genSalt(10);
            const hash = await bcrypt.hash(password, salt);
            query += ', password_hash = ?';
            params.push(hash);
        }

        query += ' WHERE id = ?';
        params.push(id);

        await pool.query(query, params);
        res.json({ message: 'Empleado actualizado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ELIMINAR EMPLEADO
exports.deleteEmployee = async (req, res) => {
    const { id } = req.params;
    try {
        // Evitar auto-eliminación (opcional pero recomendado)
        if (parseInt(id) === req.user.id) {
             return res.status(400).json({ message: 'No puedes eliminarte a ti mismo' });
        }

        await pool.query('DELETE FROM users WHERE id = ?', [id]);
        res.json({ message: 'Empleado eliminado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// OBTENER MI PERFIL
exports.getMyProfile = async (req, res) => {
    try {
        // Seleccionamos tus columnas exactas
        const [rows] = await pool.query(
            'SELECT id, full_name, email, phone, identification_id, address, role, profile_image_url, created_at FROM users WHERE id = ?', 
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
            role: user.role,
            profile_image_url: user.profile_image_url,
            created_at: user.created_at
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

// SUBIR IMAGEN DE PERFIL
exports.uploadProfileImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No se subió ninguna imagen' });
        }

        const imageUrl = req.file.filename.startsWith('http') ? req.file.filename : `/uploads/${req.file.filename}`;
        
        // Opcional: Borrar la imagen anterior del servidor
        const [rows] = await pool.query('SELECT profile_image_url FROM users WHERE id = ?', [req.user.id]);
        if (rows.length > 0 && rows[0].profile_image_url) {
            const fs = require('fs');
            const path = require('path');
            const oldFileName = rows[0].profile_image_url.split('/').pop();
            const oldPath = path.join(__dirname, '../uploads', oldFileName);
            if (fs.existsSync(oldPath)) {
                fs.unlinkSync(oldPath);
            }
        }

        await pool.query('UPDATE users SET profile_image_url = ? WHERE id = ?', [imageUrl, req.user.id]);

        res.json({ message: 'Imagen de perfil actualizada', profile_image_url: imageUrl });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};

