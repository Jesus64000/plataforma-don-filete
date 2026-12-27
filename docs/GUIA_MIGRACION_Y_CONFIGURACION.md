# Guía de Migración, Configuración de Correo y Google Login 🚀

Esta guía detalla los pasos requeridos para actualizar la base de datos de la plataforma **Don Filete**, configurar el despacho real de correos (verificación y recuperación de cuenta) e inicializar el inicio de sesión con Google.

---

## 1. Actualización de la Base de Datos MySQL 🗄️

Se han añadido columnas a la tabla `users` para soportar tokens de verificación de correo y restablecimiento de contraseña. El esquema incluye un mecanismo de retrocompatibilidad automática (los usuarios existentes quedan pre-verificados automáticamente).

Tienes dos formas de realizar esta actualización:

### Método A: Ejecución Automática (Recomendado)
Abre una terminal en la **carpeta raíz del proyecto** y ejecuta:

```bash
node server/update_db_verification.js
node server/update_db_reset.js
```

Si ves ✅ en ambos comandos, la base de datos está lista.

### Método B: Ejecución Manual en phpMyAdmin
Selecciona la base de datos `don_filete_db` y ejecuta el siguiente bloque SQL en la pestaña **SQL**:

```sql
ALTER TABLE users 
ADD COLUMN is_verified TINYINT(1) DEFAULT 1,
ADD COLUMN verification_token VARCHAR(255) DEFAULT NULL,
ADD COLUMN verification_token_expires DATETIME DEFAULT NULL,
ADD COLUMN reset_password_token VARCHAR(255) DEFAULT NULL,
ADD COLUMN reset_password_expires DATETIME DEFAULT NULL;
```

> ⚠️ Si te aparece el error "Duplicate column name", significa que las columnas ya existen. Puedes ignorarlo, todo está correcto.

---

## 2. Configuración de Envío de Correos 📧

El sistema soporta dos proveedores de correo. **Si configuras `RESEND_API_KEY`, ese se usa. Si no, usa SMTP.** No tienes que borrar nada, simplemente elige una opción.

---

### ✅ OPCIÓN A: Resend (Recomendado — 3 minutos, 3,000 correos gratis/mes)

Los correos de verificación y recuperación llegarán de forma real y profesional.

**Paso 1:** Regístrate gratis en [https://resend.com](https://resend.com)

**Paso 2:** Dentro del panel de Resend, ve a **API Keys** → **Create API Key**. Dale un nombre (ej. `Don Filete`) y copia la clave que empieza con `re_`.

**Paso 3:** Abre el archivo **`server/.env`** y agrega estas líneas:

```env
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxxxx
FROM_EMAIL=onboarding@resend.dev
FROM_NAME="Don Filete Notificaciones"
```

> 📌 **Importante sobre el `FROM_EMAIL`:**
> - Para demos o pruebas sin dominio propio, **debes usar exactamente** `onboarding@resend.dev` como remitente. Resend permite esto por defecto.
> - Para producción con dominio propio (ej. `donfilete.com`), primero verifícalo en Resend → **Domains** y luego cambia `FROM_EMAIL` por `correo@tudominio.com`.

> 📌 **Importante sobre el destinatario:**
> - En el plan gratuito sin dominio verificado, solo puedes enviar correos a la misma cuenta con la que te registraste en Resend. Para la demo, usa ese correo al registrar usuarios de prueba.
> - Con dominio verificado puedes enviar a cualquier correo del mundo.

**Paso 4:** Reinicia el servidor y listo. Los correos saldrán con el diseño premium de Don Filete.

---

### OPCIÓN B: Gmail SMTP (Alternativa, requiere más pasos)

Solo usa esta opción si no puedes usar Resend. **Deja `RESEND_API_KEY` vacío o elimínalo del `.env`.**

1. Accede a tu [Cuenta de Google](https://myaccount.google.com/).
2. Activa la **Verificación en dos pasos** (Seguridad → Verificación en dos pasos).
3. Busca **"Contraseñas de aplicación"** en la barra de búsqueda de tu cuenta.
4. Crea una nueva con el nombre `Don Filete Web`.
5. Copia el código de **16 letras** que aparece en color amarillo.
6. Edita tu **`server/.env`**:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_EMAIL=tu_correo@gmail.com
SMTP_PASSWORD=lasdicesesisletras
FROM_EMAIL=tu_correo@gmail.com
FROM_NAME="Don Filete Notificaciones"
```

---

## 3. Configuración de Inicio de Sesión con Google (OAuth 2.0) 🔑

El botón de Google Login ya está programado. Solo necesitas un **Client ID** de Google Cloud.

1. Ve a [Google Cloud Console](https://console.cloud.google.com/).
2. Crea un proyecto nuevo (ej. `Plataforma Don Filete`).
3. Ve a **API y Servicios** → **Pantalla de consentimiento de OAuth**.
   - Selecciona `Externo` (External).
   - Escribe el nombre de la app y tu correo de soporte.
4. Ve a **Credenciales** → **Crear credenciales** → **ID de cliente de OAuth**.
5. Selecciona **Aplicación web** (Web Application).
6. En **Orígenes de JavaScript autorizados** agrega:
   - `http://localhost:5173`
7. En **URI de redireccionamiento autorizados** agrega:
   - `http://localhost:5173`
8. Haz clic en **Crear** y copia el **ID de cliente** (termina en `.apps.googleusercontent.com`).
9. Agrega en **`server/.env`**:

```env
GOOGLE_CLIENT_ID=tu_id_aqui.apps.googleusercontent.com
```

10. Crea (o edita) el archivo **`client/.env`** y agrega:

```env
VITE_GOOGLE_CLIENT_ID=tu_id_aqui.apps.googleusercontent.com
```

> ⚠️ Ambos valores deben ser exactamente iguales.

---

## 4. Instrucciones de Arranque del Proyecto ⚡

### Instalar dependencias
```bash
cd server
npm install

cd ../client
npm install
```

### Arrancar el Backend (Servidor)
```bash
cd server
npm run dev
```
El servidor levanta en el puerto `3001` y se conecta a MySQL automáticamente.

### Arrancar el Frontend (Cliente)
```bash
cd client
npm run dev
```
La app estará disponible en `http://localhost:5173`.
