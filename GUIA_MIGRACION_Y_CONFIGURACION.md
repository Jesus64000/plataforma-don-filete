# Guía de Migración, Configuración de Correo SMTP y Google Login 🚀

Esta guía detalla los pasos requeridos para actualizar la base de datos de la plataforma **Don Filete**, configurar el despacho real de correos mediante SMTP (verificación y recuperación) e inicializar el inicio de sesión con Google.

---

## 1. Actualización de la Base de Datos MySQL 🗄️

Se han añadido columnas a la tabla `users` para soportar tokens de verificación de correo y restablecimiento de contraseña. El esquema incluye un mecanismo de retrocompatibilidad automática (los usuarios existentes quedan pre-verificados automáticamente).

Tienes dos formas de realizar esta actualización:

### Método A: Ejecución Automática (Recomendado)
Abre una terminal en la carpeta raíz del proyecto y ejecuta secuencialmente los siguientes comandos de Node.js:

```bash
# Ejecutar migración de verificación de correos
node server/update_db_verification.js

# Ejecutar migración de tokens de recuperación de contraseña
node server/update_db_reset.js
```

### Método B: Ejecución Manual en phpMyAdmin
Si deseas ejecutar la consulta directamente desde el panel de **phpMyAdmin** o consola de MySQL, selecciona la base de datos `don_filete_db` y ejecuta el siguiente bloque SQL en la pestaña **SQL**:

```sql
ALTER TABLE users 
ADD COLUMN is_verified TINYINT(1) DEFAULT 1,
ADD COLUMN verification_token VARCHAR(255) DEFAULT NULL,
ADD COLUMN verification_token_expires DATETIME DEFAULT NULL,
ADD COLUMN reset_password_token VARCHAR(255) DEFAULT NULL,
ADD COLUMN reset_password_expires DATETIME DEFAULT NULL;
```

---

## 2. Configuración de Correo SMTP (Nodemailer) 📧

Para enviar correos electrónicos reales de confirmación e inicio de recuperación de cuenta, edita el archivo de variables de entorno en **`server/.env`**.

### Opción 1: Cuenta de Gmail (Rápida y Gratuita)
Por seguridad, Google requiere una **Contraseña de Aplicación** de 16 caracteres en lugar de tu clave habitual.

1. Accede a tu [Cuenta de Google](https://myaccount.google.com/).
2. Asegúrate de tener activada la **Verificación en dos pasos** en la pestaña de Seguridad.
3. Escribe en la barra de búsqueda superior **"Contraseñas de aplicación"**.
4. Crea una nueva indicando un nombre identificativo (ej. `Don Filete Web`).
5. Copia el código de 16 caracteres amarillos sin espacios.
6. Edita tu **`server/.env`** de la siguiente manera:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_EMAIL=tu_cuenta@gmail.com
SMTP_PASSWORD=escribe_aqui_las_16_letras_amarillas
FROM_EMAIL=tu_cuenta@gmail.com
FROM_NAME="Don Filete Notificaciones"
```

### Opción 2: Servicio Profesional Transaccional (Resend, Brevo, SendGrid)
Para entornos de producción reales con alto tráfico, es muy recomendado utilizar un proveedor especializado para asegurar que los correos nunca caigan en SPAM.

1. Regístrate en [Brevo](https://www.brevo.com/) o [Resend](https://resend.com/) y verifica tu dominio (ej. `donfilete.com`).
2. Obtén las credenciales SMTP que te suministra la plataforma.
3. Actualiza tu **`server/.env`** así:

```env
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_EMAIL=tu_usuario_smtp_de_brevo
SMTP_PASSWORD=tu_clave_smtp_de_brevo
FROM_EMAIL=pedidos@donfilete.com
FROM_NAME="Don Filete 🔥"
```

---

## 3. Configuración de Inicio de Sesión con Google (OAuth 2.0) 🔑

El sistema ya está programado en la interfaz y el servidor. Para habilitarlo, debes registrar tu proyecto en Google Cloud Console para obtener un **Client ID**.

1. Ve a [Google Cloud Console](https://console.cloud.google.com/).
2. Crea un proyecto nuevo (ej. `Plataforma Don Filete`).
3. Accede a **API y Servicios** -> **Pantalla de consentimiento de OAuth** (OAuth Consent Screen). Configúrala como *External*, escribe el nombre de tu aplicación y tu correo de soporte.
4. Accede a **Credenciales** (Credentials) -> **Crear credenciales** -> **ID de cliente de OAuth** (OAuth Client ID).
5. Selecciona *Web Application* (Aplicación Web).
6. Añade los siguientes orígenes autorizados:
   * **Orígenes de JavaScript autorizados**:
     * `http://localhost:5173` (Entorno de desarrollo local)
     * La URL del dominio de producción si ya está publicado.
   * **URI de redireccionamiento autorizados**:
     * `http://localhost:5173`
     * La URL del dominio de producción.
7. Haz clic en **Crear** y copia el **ID de Cliente** generado (ej. `12345678-abc.apps.googleusercontent.com`).
8. Configura los archivos `.env` del proyecto:

#### En el Servidor (`server/.env`):
```env
GOOGLE_CLIENT_ID=tu_google_client_id_aqui.apps.googleusercontent.com
```

#### En el Cliente (`client/`):
Crea un archivo `.env` en la carpeta `client/` (si no existe) y agrega:
```env
VITE_GOOGLE_CLIENT_ID=tu_google_client_id_aqui.apps.googleusercontent.com
```

---

## 4. Instrucciones de Arranque del Proyecto ⚡

Una vez configuradas las variables anteriores, levanta el proyecto localmente para validar que todo funcione de maravilla:

### Paso 1: Instalar dependencias (si aplica)
```bash
# Carpeta del servidor
cd server
npm install

# Carpeta del cliente
cd ../client
npm install
```

### Paso 2: Arrancar el Servidor Backend
```bash
cd server
npm run dev
```
*(El servidor backend levantará por defecto en el puerto `3001` y se conectará automáticamente a MySQL).*

### Paso 3: Arrancar el Servidor Frontend (Cliente)
```bash
cd client
npm run dev
```
*(La terminal te proveerá el enlace local de desarrollo, usualmente `http://localhost:5173`).*
