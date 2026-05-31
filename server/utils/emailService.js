const nodemailer = require('nodemailer');

const sendEmail = async (options) => {

    // ============================================================
    // OPCIÓN 1: RESEND (Si está configurado RESEND_API_KEY en .env)
    // ============================================================
    if (process.env.RESEND_API_KEY) {
        const { Resend } = require('resend');
        const resend = new Resend(process.env.RESEND_API_KEY);

        const fromAddress = process.env.FROM_EMAIL
            ? `${process.env.FROM_NAME || 'Don Filete'} <${process.env.FROM_EMAIL}>`
            : 'Don Filete Notificaciones <onboarding@resend.dev>';

        const { data, error } = await resend.emails.send({
            from: fromAddress,
            to: options.email,
            subject: options.subject,
            html: options.message,
        });

        if (error) {
            throw new Error(`Error de Resend: ${error.message}`);
        }

        console.log(`✅ Correo enviado con Resend. ID: ${data?.id}`);
        return;
    }

    // ============================================================
    // OPCIÓN 2: SMTP / NODEMAILER (Gmail u otro proveedor SMTP)
    // ============================================================
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT, 10) || 587,
        secure: false, // true para puerto 465, false para otros puertos
        auth: {
            user: process.env.SMTP_EMAIL,
            pass: process.env.SMTP_PASSWORD
        },
        tls: {
            rejectUnauthorized: false // Evita bloqueos por certificados autofirmados locales
        }
    });

    const mailOptions = {
        from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
        to: options.email,
        subject: options.subject,
        html: options.message
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Correo enviado con SMTP a ${options.email}`);
};

module.exports = sendEmail;