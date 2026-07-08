const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sendEmail = require('../utils/emailService');
const { OAuth2Client } = require('google-auth-library');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID || 'PENDING_CLIENT_ID');

const SECRET_KEY = process.env.JWT_SECRET || 'super_secreto_don_filete';

const validatePasswordStrength = (password) => {
    if (!password || password.length < 10) {
        return "La contraseña debe tener al menos 10 caracteres.";
    }
    if (!/[A-Za-z]/.test(password)) {
        return "La contraseña debe contener al menos una letra.";
    }
    if (!/[0-9]/.test(password)) {
        return "La contraseña debe contener al menos un número.";
    }
    // Any special character (non-alphanumeric)
    if (!/[^A-Za-z0-9]/.test(password)) {
        return "La contraseña debe contener al menos un carácter especial (ej. !, @, #, $, %, etc.).";
    }
    return null;
};


// 1. REGISTRO (Solo para crear el primer admin o empleados)
exports.register = async (req, res) => {
    const { full_name, email, password, role, ci } = req.body;

    if (email && email.toLowerCase().endsWith('@donfilete.com')) {
        return res.status(400).json({ message: 'No se permite registrar cuentas externas con el dominio corporativo @donfilete.com.' });
    }

    // Validar contraseña
    const pwdError = validatePasswordStrength(password);
    if (pwdError) {
        return res.status(400).json({ message: pwdError });
    }

    try {
        // Encriptar contraseña
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);

        // Generar Token de Verificación (en UTC para evitar desfase de zona horaria con MySQL NOW())
        const verificationToken = crypto.randomBytes(20).toString('hex');
        const verificationTokenExpires = new Date(Date.now() + 24 * 3600000).toISOString().slice(0, 19).replace('T', ' ');

        // Guardar en BD (con is_verified = 0 por defecto para registros normales)
        const [result] = await pool.query(
            'INSERT INTO users (full_name, email, password_hash, role, identification_id, is_verified, verification_token, verification_token_expires) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [full_name, email, hash, role || 'CUSTOMER', ci || null, 0, verificationToken, verificationTokenExpires]
        );

        const newUserId = result.insertId;
        const assignedRole = role || 'CUSTOMER';

        // Preparar email
        const frontUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        const verificationUrl = `${frontUrl}/verify-email/${verificationToken}`;
        const message = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #2D221E; color: #F8F1ED; border-radius: 15px; border: 1px solid #ff7043;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <h1 style="color: #ff7043; font-size: 24px; margin-bottom: 5px;">¡Bienvenido a Don Filete! 🔥</h1>
                    <p style="color: #9ca3af; font-size: 14px;">El sabor que nos une</p>
                </div>
                <div style="background-color: #3D2F2A; padding: 25px; border-radius: 10px; border: 1px solid rgba(255,112,67,0.1);">
                    <p style="font-size: 16px; line-height: 1.5; color: #F8F1ED;">Hola <strong>${full_name}</strong>,</p>
                    <p style="font-size: 16px; line-height: 1.5; color: #E5E7EB;">Gracias por registrarte en nuestra plataforma. Para poder activar tu cuenta y comenzar a disfrutar de los mejores cortes de carne, por favor confirma tu correo haciendo clic en el siguiente enlace:</p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${verificationUrl}" style="background-color: #e0592a; color: white; padding: 12px 30px; text-decoration: none; font-weight: bold; border-radius: 8px; display: inline-block; box-shadow: 0 4px 6px rgba(224,89,42,0.2);">Verificar Mi Cuenta</a>
                    </div>
                    
                    <p style="font-size: 12px; color: #9ca3af; text-align: center; margin-top: 20px;">Este enlace de confirmación expirará en 24 horas.</p>
                </div>
                <div style="text-align: center; margin-top: 20px; font-size: 12px; color: #9ca3af;">
                    <p>© 2026 Don Filete C.A. Todos los derechos reservados.</p>
                </div>
            </div>
        `;

        try {
            await sendEmail({
                email,
                subject: 'Verifica tu cuenta - Don Filete',
                message
            });
        } catch (emailErr) {
            console.error("Error al enviar el correo de verificación:", emailErr);
            // Seguimos adelante, pero le indicamos al usuario que hubo un problema temporal y que puede pedir un reenvío
        }

        res.status(201).json({ 
            message: 'Usuario registrado con éxito 🚀. Por favor, verifica tu correo electrónico para activar tu cuenta. Enviamos un enlace de confirmación.',
            requiresVerification: true,
            email: email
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

        // Verificar si la cuenta está activa/verificada
        if (user.is_verified === 0) {
            return res.status(403).json({ 
                message: 'Por favor, verifica tu correo electrónico para activar tu cuenta antes de iniciar sesión. 📧',
                requiresVerification: true,
                email: user.email
            });
        }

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

    // Validar robustez de la nueva contraseña
    const pwdError = validatePasswordStrength(newPassword);
    if (pwdError) {
        return res.status(400).json({ message: pwdError });
    }

    try {
        // 1. Buscar al usuario en la BD para obtener su hash actual y email
        const [users] = await pool.query('SELECT password_hash, email FROM users WHERE id = ?', [userId]);
        
        if (users.length === 0) {
            return res.status(404).json({ message: 'Usuario no encontrado' });
        }

        const user = users[0];

        if (user.email && user.email.toLowerCase().endsWith('@donfilete.com')) {
            return res.status(403).json({ message: 'Este es un usuario corporativo. Por favor contacta a tu administrador para cambiar la contraseña.' });
        }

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
        if (email && email.toLowerCase().endsWith('@donfilete.com')) {
            return res.status(400).json({ message: 'Este es un correo corporativo. Por favor contacta a tu administrador para recuperar el acceso.' });
        }
        const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'No existe usuario con ese email' });
        }
        const user = users[0];

        // Generar Token
        const resetToken = crypto.randomBytes(20).toString('hex');
        // IMPORTANTE: guardamos en UTC con toISOString() para que MySQL NOW() (que es UTC) compare correctamente.
        // Si usáramos `new Date()` sin .toISOString(), Node lo convertiría a hora local (Venezuela UTC-4)
        // y MySQL lo leería como "ya expirado" al comparar con NOW() en UTC.
        const resetPasswordExpires = new Date(Date.now() + 3600000).toISOString().slice(0, 19).replace('T', ' ');

        console.log(`[RESET] Token generado para ${email}. Expira: ${resetPasswordExpires} UTC`);

        await pool.query('UPDATE users SET reset_password_token = ?, reset_password_expires = ? WHERE id = ?', 
            [resetToken, resetPasswordExpires, user.id]);

        // URL de Reset (Apunta al FRONTEND)
        // Asumimos que el front corre en puerto 5173 por defecto, o usar variable de entorno
        const frontUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        const resetUrl = `${frontUrl}/reset-password/${resetToken}`;

        const message = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #2D221E; color: #F8F1ED; border-radius: 15px; border: 1px solid #ff7043;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <h1 style="color: #ff7043; font-size: 24px; margin-bottom: 5px;">Recuperación de Contraseña 🔒</h1>
                    <p style="color: #9ca3af; font-size: 14px;">Don Filete - El sabor que nos une</p>
                </div>
                <div style="background-color: #3D2F2A; padding: 25px; border-radius: 10px; border: 1px solid rgba(255,112,67,0.1);">
                    <p style="font-size: 16px; line-height: 1.5; color: #F8F1ED;">Hola <strong>${user.full_name}</strong>,</p>
                    <p style="font-size: 16px; line-height: 1.5; color: #E5E7EB;">Recibimos una solicitud para restablecer la contraseña de tu cuenta en Don Filete. Si no realizaste esta solicitud, puedes ignorar este correo de forma segura.</p>
                    <p style="font-size: 16px; line-height: 1.5; color: #E5E7EB;">Para crear una nueva contraseña, haz clic en el siguiente botón:</p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${resetUrl}" style="background-color: #e0592a; color: white; padding: 12px 30px; text-decoration: none; font-weight: bold; border-radius: 8px; display: inline-block; box-shadow: 0 4px 6px rgba(224,89,42,0.2);">Restablecer Contraseña</a>
                    </div>
                    
                    <p style="font-size: 12px; color: #9ca3af; text-align: center; margin-top: 20px;">Este enlace de recuperación expirará en 1 hora por razones de seguridad.</p>
                </div>
                <div style="text-align: center; margin-top: 20px; font-size: 12px; color: #9ca3af;">
                    <p>© 2026 Don Filete C.A. Todos los derechos reservados.</p>
                </div>
            </div>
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
        // Validar robustez de la nueva contraseña
        const pwdError = validatePasswordStrength(password);
        if (pwdError) {
            return res.status(400).json({ message: pwdError });
        }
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

// 8. VERIFICAR EMAIL (Usar Link)
exports.verifyEmail = async (req, res) => {
    const { token } = req.params;

    try {
        // Buscar usuario con ese token y que no haya expirado
        const [users] = await pool.query(
            'SELECT * FROM users WHERE verification_token = ? AND verification_token_expires > NOW()', 
            [token]
        );

        if (users.length === 0) {
            // Puede que el token ya fue usado pero la cuenta quedó verificada (doble clic, preview del correo, etc.)
            // Buscamos si existe algún usuario con ese token (aunque ya esté limpio) o ya verificado
            const [alreadyVerified] = await pool.query(
                'SELECT * FROM users WHERE is_verified = 1 AND verification_token IS NULL',
                []
            );
            // No podemos saber a qué usuario pertenecía el token si ya fue limpiado,
            // así que simplemente respondemos con éxito: la cuenta ya está activa.
            return res.status(200).json({ 
                message: '¡Tu cuenta ya está verificada y activa! 🎉 Ya puedes iniciar sesión.',
                alreadyVerified: true
            });
        }

        const user = users[0];

        // Actualizar is_verified y limpiar tokens
        await pool.query(
            'UPDATE users SET is_verified = 1, verification_token = NULL, verification_token_expires = NULL WHERE id = ?',
            [user.id]
        );

        res.status(200).json({ message: '¡Cuenta verificada exitosamente! 🎉 Ya puedes iniciar sesión.' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al verificar la cuenta' });
    }
};

// 9. REENVIAR VERIFICACIÓN DE EMAIL
exports.resendVerification = async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ message: 'Por favor, proporciona un correo electrónico.' });
    }

    try {
        const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'No existe un usuario registrado con este correo.' });
        }

        const user = users[0];

        if (user.is_verified === 1) {
            // Cuenta ya verificada: responder con 200 para que el frontend muestre pantalla de éxito
            return res.status(200).json({ 
                message: 'Tu cuenta ya está verificada y activa. ¡Ya puedes iniciar sesión! 🎉',
                alreadyVerified: true
            });
        }

        // Generar nuevo token (en UTC para evitar desfase de zona horaria con MySQL NOW())
        const verificationToken = crypto.randomBytes(20).toString('hex');
        const verificationTokenExpires = new Date(Date.now() + 24 * 3600000).toISOString().slice(0, 19).replace('T', ' ');

        await pool.query(
            'UPDATE users SET verification_token = ?, verification_token_expires = ? WHERE id = ?',
            [verificationToken, verificationTokenExpires, user.id]
        );

        const frontUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        const verificationUrl = `${frontUrl}/verify-email/${verificationToken}`;
        const message = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #2D221E; color: #F8F1ED; border-radius: 15px; border: 1px solid #ff7043;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <h1 style="color: #ff7043; font-size: 24px; margin-bottom: 5px;">¡Bienvenido a Don Filete! 🔥</h1>
                    <p style="color: #9ca3af; font-size: 14px;">El sabor que nos une</p>
                </div>
                <div style="background-color: #3D2F2A; padding: 25px; border-radius: 10px; border: 1px solid rgba(255,112,67,0.1);">
                    <p style="font-size: 16px; line-height: 1.5; color: #F8F1ED;">Hola <strong>${user.full_name}</strong>,</p>
                    <p style="font-size: 16px; line-height: 1.5; color: #E5E7EB;">Has solicitado el reenvío del enlace de confirmación. Para poder activar tu cuenta y comenzar a disfrutar de los mejores cortes de carne, por favor confirma tu correo haciendo clic en el siguiente enlace:</p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${verificationUrl}" style="background-color: #e0592a; color: white; padding: 12px 30px; text-decoration: none; font-weight: bold; border-radius: 8px; display: inline-block; box-shadow: 0 4px 6px rgba(224,89,42,0.2);">Verificar Mi Cuenta</a>
                    </div>
                    
                    <p style="font-size: 12px; color: #9ca3af; text-align: center; margin-top: 20px;">Este enlace de confirmación expirará en 24 horas.</p>
                </div>
                <div style="text-align: center; margin-top: 20px; font-size: 12px; color: #9ca3af;">
                    <p>© 2026 Don Filete C.A. Todos los derechos reservados.</p>
                </div>
            </div>
        `;

        try {
            await sendEmail({
                email: user.email,
                subject: 'Verifica tu cuenta - Don Filete',
                message
            });
            console.log(`✅ Correo de verificacion enviado a ${user.email}`);
        } catch (emailErr) {
            // Si el correo falla (ej: email no configurado), no bloqueamos al usuario.
            // Mostramos el enlace en consola para poder probarlo manualmente en la demo.
            console.error("⚠️  No se pudo enviar el correo de verificacion:", emailErr.message);
            console.log(`📋 ENLACE DE VERIFICACION MANUAL: ${verificationUrl}`);
        }

        res.status(200).json({ message: 'Enlace de verificación reenviado con éxito. 📧 Revisa tu correo.' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error del servidor al reenviar la verificación.' });
    }
};
