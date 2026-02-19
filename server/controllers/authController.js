const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const SECRET_KEY = process.env.JWT_SECRET || 'super_secreto_don_filete';

// 1. REGISTRO (Solo para crear el primer admin o empleados)
exports.register = async (req, res) => {
    const { full_name, email, password, role } = req.body;

    try {
        // Verificar si ya existe
        const [existing] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ message: 'El usuario ya existe' });
        }

        // Encriptar contraseña
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);

        // Guardar en BD
        await pool.query(
            'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [full_name, email, hash, role || 'CUSTOMER']
        );

        res.status(201).json({ message: 'Usuario creado exitosamente 🚀' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 2. LOGIN (Entrada al sistema)
exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        // Buscar usuario
        const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ message: 'Credenciales inválidas' });
        }

        const user = users[0];

        // Verificar contraseña
        const validPassword = await bcrypt.compare(password, user.password_hash);
        if (!validPassword) {
            return res.status(401).json({ message: 'Credenciales inválidas' });
        }

        // Crear Token (El pase de acceso)
        const token = jwt.sign(
            { id: user.id, role: user.role, name: user.full_name },
            SECRET_KEY,
            { expiresIn: '8h' } // Dura 8 horas la sesión
        );

        // Responder con datos (sin el password)
        res.json({
            message: 'Bienvenido Socio 🥩',
            token,
            user: {
                id: user.id,
                name: user.full_name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 3. VERIFICAR TOKEN (Middleware de Protección)
exports.protect = (req, res, next) => {
    const token = req.headers['authorization'];

    if (!token) {
        return res.status(403).json({ message: 'No hay token, permiso denegado' });
    }

    try {
        const decoded = jwt.verify(token.split(" ")[1], SECRET_KEY); // "Bearer TOKEN"
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Token inválido o expirado' });
    }
};

// 4. VERIFICAR ROL (Solo Admins)
exports.adminOnly = (req, res, next) => {
    const role = req.user.role ? req.user.role.toUpperCase() : '';
    if (role !== 'ADMIN' && role !== 'OWNER') {
        return res.status(403).json({ message: 'Acceso restringido a Gerencia 👔' });
    }
    next();
};
