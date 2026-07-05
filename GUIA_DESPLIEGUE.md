# 🥩 Guía de Despliegue Gratis (Vercel, Render y Aiven.io)

Esta guía explica paso a paso cómo desplegar la plataforma **Don Filete** de manera **100% gratuita y sin necesidad de ingresar tarjetas de crédito**, utilizando el siguiente stack moderno:
- **Frontend (Cliente):** Vercel (Hobby Tier - Gratis)
- **Backend (Servidor):** Render (Web Service Free Tier - Gratis)
- **Base de Datos:** Aiven.io (MySQL Free Tier - 5GB Gratis para siempre)

---

## 🗺️ Arquitectura de Despliegue

```mermaid
graph TD
    Client[Frontend: Vercel] -->|Peticiones HTTPS con VITE_API_URL| Server[Backend: Render]
    Server -->|Conexión Segura SSL| DB[(MySQL: Aiven.io)]
```

---

## 📋 Fase 1: Subir el Código a GitHub
Tanto Render como Vercel compilarán tu código automáticamente cada vez que hagas un cambio en tu repositorio.
1. Crea o inicia sesión en tu cuenta de [GitHub](https://github.com/).
2. Crea un nuevo repositorio vacío llamado `plataforma-don-filete`. No añadas README, `.gitignore` ni licencias.
3. Desde tu terminal local en la carpeta del proyecto, vincula y sube el código:
   ```bash
   git init
   git add .
   git commit -m "Despliegue inicial"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/plataforma-don-filete.git
   git push -u origin main
   ```

---

## 💾 Fase 2: Configurar e Importar la Base de Datos en Aiven.io
Aiven nos proporciona un servidor MySQL administrado con **5 GB de almacenamiento gratuito**, ideal para el proyecto.

### 1. Crear el Servicio MySQL en Aiven:
1. Regístrate gratis en [Aiven.io](https://aiven.io/) usando tu cuenta de GitHub (no requiere tarjeta de crédito).
2. Haz clic en **Create Service**.
3. Selecciona **MySQL** como base de datos.
4. En **Service Plan**, selecciona la pestaña **Free** (el plan gratuito con 5GB de almacenamiento y 1GB de RAM).
5. Elige la región más cercana (ej: `us-east-1` o `us-west-2` en AWS) y dale un nombre al servicio.
6. Haz clic en **Create Service**. Aiven tardará unos 3-5 minutos en inicializar el servidor.

### 2. Configurar el Acceso Público (Firewall):
Por seguridad, Aiven bloquea todas las conexiones entrantes. Debemos permitir el acceso público temporalmente para importar los datos:
1. Una vez que tu servicio MySQL en Aiven esté en estado **Running**, haz clic en él.
2. Desplázate hacia abajo hasta la sección **Allowed IP Addresses** (Direcciones IP permitidas).
3. Añade la regla **`0.0.0.0/0`** (esto permite que tu computadora local y el servidor de Render se conecten a la base de datos).

### 3. Copiar las Credenciales de Conexión:
En la pestaña de **Overview** del servicio de Aiven, copia los siguientes valores:
* **Host**: (Ej. `mysql-xxxx.aivencloud.com`)
* **Port**: (Ej. `11410`)
* **User**: `avnadmin`
* **Password**: (Haz clic en el ojo para ver la contraseña)
* **Database Name**: `defaultdb`

### 4. Importar la Base de Datos desde tu PC:
1. En tu computadora, ve a la carpeta del proyecto y entra en el directorio **`server`**.
2. Crea un archivo llamado **`.env`** y añade las credenciales de Aiven:
   ```env
   DB_HOST=tu_host_de_aiven.aivencloud.com
   DB_PORT=11410
   DB_USER=avnadmin
   DB_PASSWORD=tu_contraseña_de_aiven
   DB_NAME=defaultdb
   DB_SSL=true
   ```
3. Abre tu terminal en la carpeta **`server`** y ejecuta los comandos para instalar las dependencias locales e importar automáticamente el archivo `.sql`:
   ```bash
   npm install
   node import_db.js
   ```
4. Verás el mensaje: *"¡Base de datos importada exitosamente!"*. Esto significa que tu base de datos en la nube de Aiven ya está poblada con todas las tablas y datos iniciales.

---

## 💻 Fase 3: Desplegar el Backend en Vercel (Serverless)
Vercel alojará y ejecutará tu backend Express utilizando funciones serverless. Ya incluimos la configuración en `server/vercel.json` para que funcione de forma automática.

### 1. Crear el Proyecto del Backend en Vercel:
1. Inicia sesión en [Vercel.com](https://vercel.com/) vinculando tu cuenta de GitHub.
2. Haz clic en **Add New...** ➔ **Project**.
3. Importa tu repositorio `plataforma-don-filete`.
4. Configuración del proyecto:
   * **Project Name:** `don-filete-backend`
   * **Framework Preset:** Selecciona **Other** (Vercel detectará la configuración automáticamente).
   * **Root Directory:** Haz clic en **Edit** y selecciona la carpeta **`server`** (¡Muy importante!).
5. Abre la sección **Environment Variables** y agrega las variables correspondientes a tu base de datos y envío de correos:
   * **`DB_HOST`** = *(Host de Aiven, ej: `mysql-xxxx.aivencloud.com`)*
   * **`DB_PORT`** = `11410`
   * **`DB_USER`** = `avnadmin`
   * **`DB_PASSWORD`** = *(Contraseña de Aiven)*
   * **`DB_NAME`** = `defaultdb`
   * **`DB_SSL`** = `true` (Obligatorio para que la conexión con Aiven viaje encriptada)
   * **`JWT_SECRET`** = *(Escribe una contraseña secreta aleatoria larga para las sesiones)*
   * **`GOOGLE_CLIENT_ID`** = *(Tu ID de Google OAuth)*
   * **`SMTP_HOST`** = `smtp.gmail.com`
   * **`SMTP_PORT`** = `587`
   * **`SMTP_EMAIL`** = *(Tu correo de Gmail)*
   * **`SMTP_PASSWORD`** = *(Tu contraseña de aplicación de Google de 16 letras)*
   * **`FROM_EMAIL`** = *(Tu mismo correo de Gmail)*
   * **`FROM_NAME`** = `Don Filete Notificaciones`
   * **`FRONTEND_URL`** = *(Déjala temporalmente como `https://placeholder.com`. La actualizaremos en la Fase 5)*
6. Haz clic en **Deploy**.
7. Copia la URL pública del backend que Vercel te asigne (ej: `https://don-filete-backend.vercel.app`).

### 2. Configurar el Almacenamiento Vercel Blob (Para las fotos):
Una ventaja de usar Vercel para el backend es que puedes conectar el almacenamiento Blob con un par de clics:
1. En el Dashboard de tu backend (`don-filete-backend`), haz clic en la pestaña **Storage** en la barra superior.
2. Selecciona **Blob** y haz clic en **Create**.
3. Ponle un nombre y finaliza la creación.
4. Al hacer esto, Vercel inyectará de manera automática la variable **`BLOB_READ_WRITE_TOKEN`** en la configuración de tu backend sin que tengas que copiarla manualmente.
5. Ve a la pestaña **Deployments**, haz clic en los tres puntos de la última compilación y selecciona **Redeploy** para aplicar la nueva variable.

---

## 🎨 Fase 4: Desplegar el Frontend en Vercel
Vercel compilará la aplicación web en React/Vite y la servirá de forma ultra-rápida.

1. Ve a [Vercel.com](https://vercel.com/) e inicia sesión con GitHub.
2. Haz clic en **Add New...** ➔ **Project**.
3. Importa tu repositorio `plataforma-don-filete` (creando un proyecto separado al del backend).
4. Configuración del proyecto:
   * **Project Name:** `plataforma-don-filete`
   * **Framework Preset:** `Vite`
   * **Root Directory:** Haz clic en **Edit** y selecciona la carpeta **`client`** (¡Muy importante!).
5. Abre la sección **Environment Variables** y agrega:
   * **Key:** `VITE_API_URL` | **Value:** `https://don-filete-backend.vercel.app/api` (La URL pública que copiaste del backend en el paso anterior, agregando `/api` al final).
   * **Key:** `VITE_GOOGLE_CLIENT_ID` | **Value:** *(Tu ID de cliente de Google OAuth)*
6. Haz clic en **Deploy**.
7. Vercel te entregará tu dominio público definitivo (ej: `https://plataforma-don-filete.vercel.app`). Copia esta dirección.

---

## 🔗 Fase 5: Conexión Final (CORS y Google Login)

### 1. Configurar CORS en el Backend:
1. Vuelve a tu panel de **Vercel.com** y entra en el proyecto de tu backend (`don-filete-backend`).
2. Ve a la pestaña **Settings** ➔ **Environment Variables**.
3. Busca la variable **`FRONTEND_URL`** y edita su valor con tu URL definitiva del frontend en Vercel (ej: `https://plataforma-don-filete.vercel.app`).
4. Haz una **Redeploy** (Volver a desplegar) desde la pestaña **Deployments** para aplicar los cambios de CORS.

### 2. Actualizar Google Cloud Console:
1. Accede a [Google Cloud Console](https://console.cloud.google.com/).
2. Ve a **APIs & Services** ➔ **Credentials** y edita tu ID de cliente OAuth 2.0.
3. En **Authorized JavaScript origins** y **Authorized redirect URIs**, añade la URL de Vercel de tu frontend:
   * `https://plataforma-don-filete.vercel.app`
4. Guarda los cambios y espera 2 minutos a que Google los propague.
