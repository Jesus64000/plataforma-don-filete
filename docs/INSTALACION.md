# Guía de Instalación y Despliegue

Sigue estos pasos para configurar el entorno de desarrollo de la **Plataforma Don Filete** en tu máquina local.

## Requisitos Previos

Asegúrate de tener instalado el siguiente software:
*   **Node.js** (v18 o superior)
*   **MySQL Server** (v8.0 recomendado)
*   **Git**
*   **Editor de Código** (VS Code recomendado)

## Estructura del Repositorio

El proyecto es un monorepo que contiene tanto el cliente como el servidor:
*   `/client`: Frontend (React/Vite)
*   `/server`: Backend (Node/Express)
*   `/docs`: Documentación y Scripts SQL

---

## Paso 1: Configuración de la Base de Datos

1.  Abre tu gestor de base de datos favorito (MySQL Workbench, DBeaver, phpMyAdmin).
2.  Ejecuta el script SQL ubicado en `docs/don_filete_db.sql`.
    *   Esto creará la base de datos `don_filete_db`.
    *   Creará las tablas necesarias (`users`, `categories`, `products`, `orders`, `order_items`).
    *   Insertará datos semilla iniciales.

---

## 🖥 Paso 2: Configuración del Backend (Server)

1.  Abre una terminal y navega a la carpeta del servidor:
    ```bash
    cd server
    ```
2.  Instala las dependencias:
    ```bash
    npm install
    ```
3.  Configura las variables de entorno:
    *   Crea un archivo `.env` en la raíz de `/server`.
    *   Copia el siguiente contenido y ajusta según tu configuración local de MySQL:

    ```env
    PORT=3000
    DB_HOST=localhost
    DB_USER=root
    DB_PASS=tu_contraseña_mysql
    DB_NAME=don_filete_db
    JWT_SECRET=tu_secreto_super_seguro
    CLIENT_URL=http://localhost:5173

    # Configuración de Email (Nodemailer) - Requerido para Recuperar Contraseña
    SMTP_HOST=smtp.gmail.com
    SMTP_PORT=587
    SMTP_EMAIL=tu_email@gmail.com
    SMTP_PASSWORD=tu_app_password
    FROM_EMAIL=no-reply@donfilete.com
    FROM_NAME="Don Filete Notificaciones"
    FRONTEND_URL=http://localhost:5173
    ```

4.  Inicia el servidor en modo desarrollo:
    ```bash
    npm run dev
    ```
    *   Deberías ver un mensaje indicando que el servidor corre en el puerto 3000 y la DB está conectada.

---

## Paso 3: Configuración del Frontend (Client)

1.  Abre una **nueva** terminal y navega a la carpeta del cliente:
    ```bash
    cd client
    ```
2.  Instala las dependencias:
    ```bash
    npm install
    ```
3.  (Opcional) Configura variables de entorno si es necesario, aunque Vite suele detectarlas automáticamente si se usan prefijos `VITE_`.
    *   El frontend está configurado para apuntar a `http://localhost:3000` por defecto en su configuración de Axios (`client/src/services/api.js`).

4.  Inicia la aplicación:
    ```bash
    npm run dev
    ```
5.  Abre tu navegador en la URL que muestra la terminal (usualmente `http://localhost:5173`).

---

## 🛠 Solución de Problemas Comunes

### Error de Conexión a Base de Datos
*   Verifica que el servicio de MySQL esté corriendo.
*   Revisa que las credenciales en `server/.env` sean correctas.

### Error de CORS
*   Asegúrate de que `CLIENT_URL` en el `.env` del servidor coincida exactamente con la URL donde corre tu frontend (ej: `http://localhost:5173`).

### Imágenes no cargan
*   Verifica que la carpeta `server/uploads` exista. Si no, créala manualmente.
