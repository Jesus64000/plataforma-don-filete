# 🚀 Manual de Instalación y Despliegue: Plataforma Don Filete

Este manual detalla paso a paso cómo instalar, configurar y desplegar el sistema e-commerce de **Don Filete** desde cero en un entorno local o de producción.

---

## 📋 Requisitos Previos

Antes de comenzar, asegúrate de tener instalados los siguientes componentes en tu máquina:

1. **Node.js**: Versión 18.0.0 o superior (Se recomienda la versión LTS actual).
2. **NPM**: Viene incluido con Node.js (Versión 9.x o superior).
3. **XAMPP / WAMP / MySQL Server**: Para gestionar la base de datos MySQL localmente.
4. **Git**: Para clonar o manejar el proyecto.
5. **Cuentas y Credenciales**:
   - Cuenta de correo electrónico comercial para envío de notificaciones (Servicio SMTP).
   - Acceso a la base de datos para la ingesta del archivo SQL inicial.

---

## 💾 1. Configuración de la Base de Datos

El proyecto cuenta con una base de datos centralizada que ya incluye todas las tablas de configuración, inventario, pedidos y usuarios (incluyendo el sistema de auditoría y tasa BCV).

1. Abre el panel de control de **XAMPP** y enciende los módulos **Apache** y **MySQL**.
2. Dirígete a **phpMyAdmin** desde tu navegador: `http://localhost/phpmyadmin`.
3. Haz clic en **Nueva** en la barra lateral izquierda para crear una nueva base de datos.
4. Nombra la base de datos exactamente como: `don_filete_db` y asegúrate de usar el cotejamiento `utf8mb4_general_ci`. Haz clic en **Crear**.
5. Selecciona la recién creada base de datos `don_filete_db`.
6. Ve a la pestaña **Importar** en el menú superior.
7. Haz clic en **Seleccionar archivo** y busca el archivo `.sql` principal de la base de datos (por ejemplo, `DB_don_filete.sql` ubicado en la carpeta del backend o base del proyecto).
8. Desplázate hacia abajo y haz clic en **Importar** (o _Go_).

> **¡Listo!** Tu base de datos ahora contiene todas las tablas listas para operar, incluyendo la configuración inicial de la tienda y la tabla de usuarios.

---

## ⚙️ 2. Configuración del Servidor Backend (API)

El Backend es el núcleo de la plataforma. Procesa los pedidos, maneja la seguridad (JWT), envía los correos electrónicos y mantiene sincronizada automáticamente la tasa del dólar consultando al Banco Central de Venezuela.

### 2.1. Instalación de dependencias

Abre una terminal, navega a la carpeta del servidor y ejecuta el comando de instalación:

```bash
cd server
npm install
```

### 2.2. Variables de Entorno (.env)

Dentro de la carpeta `server/`, crea un archivo llamado `.env` (si no existe) basado en el archivo de ejemplo o agrega directamente las siguientes líneas. Rellena los datos con tus credenciales locales o de producción:

```env
# ── Servidor ──
PORT=3001
FRONTEND_URL=http://localhost:5173

# ── Base de Datos (MySQL XAMPP) ──
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=don_filete_db

# ── Seguridad (JWT) ──
JWT_SECRET=escribe_aqui_un_codigo_secreto_largo_y_dificil_de_adivinar_123!@#

# ── Notificaciones por Correo (Nodemailer SMTP) ──
# Ejemplo con Gmail (requiere "Contraseña de Aplicación")
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_EMAIL=tu_correo_de_negocio@gmail.com
SMTP_PASSWORD=tu_contraseña_de_aplicacion
FROM_EMAIL=no-reply@donfilete.com
FROM_NAME="Don Filete Notificaciones"
```

### 2.3. Ejecutar el Servidor

Para encender el servidor en modo desarrollo con reinicio automático:

```bash
npm run dev
```

Deberías ver en la consola mensajes confirmando: `🚀 Servidor corriendo en http://localhost:3001` y `✅ Conectado exitosamente a MySQL (Don Filete DB)`. Además, observarás que el motor de sincronización (`node-cron`) arranca su búsqueda inicial de la tasa BCV.

---

## 🎨 3. Configuración del Frontend (Tienda y Panel Admin)

El Frontend representa el E-Commerce para los clientes finales y el Dashboard Administrativo Inteligente para la gestión del negocio.

### 3.1. Instalación de dependencias

Abre una **nueva** terminal (sin cerrar la del backend), navega a la carpeta de cliente e instala las librerías:

```bash
cd client
npm install
npm install sweetalert2
```

### 3.2. Vinculación del API

En la carpeta `client/src/services/api.js`, asegúrate de que la constante `API_URL` apunte al puerto donde corre tu servidor Backend. Por defecto para entornos de desarrollo local es:

```javascript
const API_URL = "http://localhost:3001/api";
```

_(Si llevas el sistema a producción, debes ajustar esta URL al dominio público de tu API, por ejemplo, `https://api.mipagina.com/api`)._

### 3.3. Ejecutar la Web

Para encender la plataforma en modo desarrollo:

```bash
npm run dev
```

La terminal mostrará que tu e-commerce está listo y podrás abrirlo en tu navegador escribiendo `http://localhost:5173/`.

---

## 👑 4. Acceso al Panel de Administración

Para gestionar inventario, ventas y la configuración avanzada, debes iniciar sesión como Administrador.

1. Navega a la ruta de inicio de sesión de la tienda (generalmente haciendo clic en un ícono de candado, perfil o directamente en `/login`).
2. Si acabas de instalar la BD limpia, puedes generar tu primer usuario Administrador haciendo una petición `POST` inicial a `/api/auth/register` con el rol `ADMIN` usando **Postman** (o modificando un usuario de `CUSTOMER` a `ADMIN` directamente desde `phpMyAdmin` en la tabla `users`).
3. Una vez logueado con éxito, la plataforma detectará tu seguridad JWT de Administrador y te habilitará los botones de acceso al **Dashboard (Panel)**.

Desde el Panel de Administración podrás:

- ✅ Actualizar productos e inventario.
- ✅ Procesar pedidos y despachar.
- ✅ Sincronizar / ajustar manualmente la tasa oficial (BCV).
- ✅ Generar tickets térmicos (PDF de 80mm).

---

## 🚀 5. Empaquetado para Producción

Si deseas subir el cliente a un hosting comercial definitivo (ej. Hostinger, Render, Vercel), asegúrate de "empaquetar" el proyecto de React:

```bash
cd client
npm run build
```

Esto generará una carpeta `dist/` en el `client/` que contiene HTML, CSS y JS altamente minificado y optimizado. El contenido de esa carpeta es el que subirás directamente al publicador de páginas web estáticas de tu proveedor de hosting. El Backend de Node.js se debe alojar en un VPS o un servicio en la nube (ej. Render Web Service, Railway, AWS).

---

_Fin del Manual Técnico de Don Filete. ¡Que comiencen las ventas! 🥩🥩💸_
