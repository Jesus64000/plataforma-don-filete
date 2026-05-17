const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sendEmail = require('../utils/emailService');
const { OAuth2Client } = require('google-auth-library');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID || 'PENDING_CLIENT_ID');

const SECRET_KEY = process.env.JWT_SECRET || 'super_secreto_don_filete';

// 1. REGISTRO (Solo para crear el primer admin o empleados)
exports.register = async (req, res) => {
    const { full_name, email, password, role, ci } = req.body;

    try {
        // Encriptar contraseña
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);

        // Guardar en BD
        const [result] = await pool.query(
            'INSERT INTO users (full_name, email, password_hash, role, identification_id) VALUES (?, ?, ?, ?, ?)',
            [full_name, email, hash, role || 'CUSTOMER', ci || null]
        );

        const newUserId = result.insertId;
        const assignedRole = role || 'CUSTOMER';

        // Crear Token (Auto-Login instantáneo)
        const token = jwt.sign(
            { id: newUserId, role: assignedRole, name: full_name },
            SECRET_KEY,
            { expiresIn: '8h' }
        );

        res.status(201).json({ 
            message: 'Usuario creado exitosamente 🚀',
            token,
            user: {
                id: newUserId,
                name: full_name,
                email: email,
                role: assignedRole
            }
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            if (error.sqlMessage.includes('email')) {
                return res.status(400).json({ message: 'Este correo ya está registrado.' });
            }
            if (error.sqlMessage.includes('identification_id')) {
                return res.status(400).json({ message: 'Esta cédula ya está registrada.' });
            }
            return res.status(400).json({ message: 'Registro duplicado.' });
        }
        res.status(500).json({ error: error.message });
    }
};

// 1.5. GOOGLE LOGIN
exports.googleLogin = async (req, res) => {
    const { credential } = req.body;
    try {
        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        const { sub, email, name, picture } = payload; // sub es el google_id único

        // Buscar si ya existe el usuario por email
        const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        let user;

        if (users.length > 0) {
            user = users[0];
            // Si el usuario existe pero no tiene google_id, lo actualizamos (vinculación de cuenta)
            if (!user.google_id) {
                await pool.query('UPDATE users SET google_id = ?, profile_image_url = IFNULL(profile_image_url, ?) WHERE id = ?', [sub, picture, user.id]);
            }
        } else {
            // Crear nuevo usuario si no existe
            const [result] = await pool.query(
                'INSERT INTO users (full_name, email, google_id, role, profile_image_url) VALUES (?, ?, ?, ?, ?)',
                [name, email, sub, 'CUSTOMER', picture]
            );
            
            // Obtener el usuario recién creado
            const [newUsers] = await pool.query('SELECT * FROM users WHERE id = ?', [result.insertId]);
            user = newUsers[0];
        }

        // Crear Token JWT para nuestra aplicación
        const token = jwt.sign(
            { id: user.id, role: user.role, name: user.full_name },
            SECRET_KEY,
            { expiresIn: '8h' }
        );

        res.json({
            message: 'Inicio de sesión con Google exitoso 🚀',
            token,
            user: {
                id: user.id,
                name: user.full_name,
                email: user.email,
                role: user.role,
                profile_image_url: user.profile_image_url
            }
        });

    } catch (error) {
        console.error('Error Google Login:', error);
        res.status(401).json({ message: 'Error en autenticación con Google' });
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
    console.log("Verifying Admin Role:", role); // Debug
    if (role !== 'ADMIN' && role !== 'OWNER') {
        return res.status(403).json({ message: 'Acceso restringido a Gerencia 👔' });
    }
    next();
};

// 5. CAMBIO DE CONTRASEÑA (Usuario Logueado)
exports.changePassword = async (req, res) => {
    // Obtenemos los datos del body y del usuario autenticado (req.user viene del middleware protect)
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: 'Por favor ingrese ambas contraseñas' });
    }

    try {
        // 1. Buscar al usuario en la BD para obtener su hash actual
        const [users] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [userId]);
        
        if (users.length === 0) {
            return res.status(404).json({ message: 'Usuario no encontrado' });
        }

        const user = users[0];

        // 2. Verificar que la contraseña actual ingresada sea correcta
        const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ message: 'La contraseña actual es incorrecta' });
        }

        // 3. Encriptar la nueva contraseña
        const salt = await bcrypt.genSalt(10);
        const newHash = await bcrypt.hash(newPassword, salt);

        // 4. Actualizar en la BD
        await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, userId]);

        res.json({ message: 'Contraseña actualizada correctamente 🔒' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al actualizar contraseña' });
    }
};

// 6. RECUPERAR CONTRASEÑA (Solicitar Link)
exports.forgotPassword = async (req, res) => {
    const { email } = req.body;
    try {
        const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'No existe usuario con ese email' });
        }
        const user = users[0];

        // Generar Token
        const resetToken = crypto.randomBytes(20).toString('hex');
        // Hash del token para guardar en BD (Seguridad extra, aunque opcional, aquí guardaremos directo para simplificar o hash simple)
        // Para simplificar debugging guardaremos el token tal cual, en producción idealmente hash.
        const resetPasswordExpires = new Date(Date.now() + 3600000); // 1 hora

        await pool.query('UPDATE users SET reset_password_token = ?, reset_password_expires = ? WHERE id = ?', 
            [resetToken, resetPasswordExpires, user.id]);

        // URL de Reset (Apunta al FRONTEND)
        // Asumimos que el front corre en puerto 5173 por defecto, o usar variable de entorno
        const frontUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        const resetUrl = `${frontUrl}/reset-password/${resetToken}`;

        const message = `
            <h1>Recuperación de Contraseña</h1>
            <p>Has solicitado restablecer tu contraseña en Don Filete.</p>
            <p>Haz clic en el siguiente enlace para crear una nueva contraseña:</p>
            <a href="${resetUrl}" clicktracking=off>${resetUrl}</a>
            <p>Este enlace expira en 1 hora.</p>
        `;

        try {
            await sendEmail({
                email: user.email,
                subject: 'Recuperar Contraseña - Don Filete',
                message
            });
            res.status(200).json({ message: 'Correo de recuperación enviado 📧' });
        } catch (err) {
            console.error("Email Error:", err);
            // Si falla el email, limpiamos el token
            await pool.query('UPDATE users SET reset_password_token = NULL, reset_password_expires = NULL WHERE id = ?', [user.id]);
            return res.status(500).json({ message: 'Error al enviar el correo' });
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error del servidor' });
    }
};

// 7. RESTABLECER CONTRASEÑA (Usar Link)
exports.resetPassword = async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;

    try {
        // Buscar usuario con ese token y que no haya expirado
        // La fecha de expiración debe ser MAYOR a ahora
        const [users] = await pool.query(
            'SELECT * FROM users WHERE reset_password_token = ? AND reset_password_expires > NOW()', 
            [token]
        );

        if (users.length === 0) {
            return res.status(400).json({ message: 'Token inválido o expirado' });
        }

        const user = users[0];

        // Encriptar nueva contraseña
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);

        // Actualizar password y limpiar tokens
        await pool.query(
            'UPDATE users SET password_hash = ?, reset_password_token = NULL, reset_password_expires = NULL WHERE id = ?',
            [hash, user.id]
        );

        res.status(200).json({ message: 'Contraseña restablecida exitosamente 🎉' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al restablecer contraseña' });
    }
};
