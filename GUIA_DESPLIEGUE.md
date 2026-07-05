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

## 💻 Fase 3: Desplegar el Backend en Render.com
Render alojará el servidor Node.js/Express de manera gratuita.

### 1. Crear el Web Service:
1. Regístrate gratis en [Render.com](https://render.com/) vinculando tu cuenta de GitHub.
2. En tu Dashboard, haz clic en **New +** y selecciona **Web Service**.
3. Selecciona **Build and deploy from a Git repository** y conecta tu repositorio `plataforma-don-filete`.
4. Rellena los datos de configuración básica:
   * **Name:** `don-filete-backend`
   * **Language:** `Node`
   * **Root Directory:** `server`
   * **Build Command:** `npm install`
   * **Start Command:** `npm start`
   * **Instance Type:** Selecciona **Free** (Gratuito).

### 2. Configurar las Variables de Entorno en Render:
Desplázate hacia abajo hasta la sección **Advanced** y haz clic en **Add Environment Variable**. Agrega las siguientes variables:
* **`DB_HOST`** = *(Host de Aiven)*
* **`DB_PORT`** = *(Puerto de Aiven, ej: `11410`)*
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

> [!TIP]
> **Almacenamiento de imágenes con Vercel Blob (100% Gratis y Permanente):**
> Para evitar que las imágenes de tus productos o configuraciones se borren al reiniciarse el servidor de Render, el backend tiene integrado **Vercel Blob** de forma nativa. 
> 
> Sigue estos pasos para configurarlo:
> 
> 1. Ve a tu panel de **Vercel.com**.
> 2. Entra al proyecto de tu frontend.
> 3. Ve a la pestaña **Storage** en la barra superior.
> 4. Haz clic en **Create Database** o **Connect Database** y selecciona **Blob**.
> 5. Dale un nombre y haz clic en **Create**.
> 6. En la pestaña de configuración del Blob, copia el token llamado **`BLOB_READ_WRITE_TOKEN`** (empieza por `cv_`).
> 7. Ve a tu panel de **Render.com**, abre la pestaña **Environment** de tu backend, y añade la variable:
>    * **Key:** `BLOB_READ_WRITE_TOKEN`
>    * **Value:** *(el token que copiaste de Vercel)*
> 8. Guarda los cambios. Render reiniciará tu servidor y automáticamente todas las subidas de imágenes se guardarán de forma permanente en Vercel Blob. 
> 
> *Nota: Si no configuras esta variable, el servidor guardará las imágenes de forma local (útil para desarrollo local).*

### 3. Obtener la URL pública del Backend:
1. Haz clic en **Create Web Service**.
2. Render compilará tu aplicación. Una vez que termine, verás la URL pública arriba a la izquierda (ej: `https://don-filete-backend.onrender.com`).
3. Copia esta URL (empezando con `https://`).

---

## 🎨 Fase 4: Desplegar el Frontend en Vercel
Vercel compilará la aplicación web en React/Vite y la servirá de forma ultra-rápida.

1. Ve a [Vercel.com](https://vercel.com/) e inicia sesión con GitHub.
2. Haz clic en **Add New...** ➔ **Project**.
3. Importa tu repositorio `plataforma-don-filete`.
4. Configuración del proyecto:
   * **Framework Preset:** `Vite`
   * **Root Directory:** Haz clic en **Edit** y selecciona la carpeta **`client`** (¡Muy importante!).
5. Abre la sección **Environment Variables** y agrega:
   * **Key:** `VITE_API_URL` | **Value:** `https://don-filete-backend.onrender.com/api` (La URL pública que copiaste de Render en el paso anterior, agregando `/api` al final).
   * **Key:** `VITE_GOOGLE_CLIENT_ID` | **Value:** *(Tu ID de cliente de Google OAuth)*
6. Haz clic en **Deploy**.
7. Vercel te entregará tu dominio público definitivo (ej: `https://plataforma-don-filete.vercel.app`). Copia esta dirección.

> [!NOTE]
> El proyecto ya incluye un archivo `client/vercel.json` en la carpeta `client`. Esto evita que aparezca un error 404 cuando los usuarios recarguen páginas secundarias de la web.

---

## 🔗 Fase 5: Conexión Final (CORS y Google Login)

### 1. Configurar CORS en el Backend:
1. Vuelve a tu panel de **Render.com** y entra en tu Web Service del backend.
2. Ve a la pestaña **Environment** (Variables de entorno).
3. Busca la variable **`FRONTEND_URL`** y edita su valor con tu URL definitiva de Vercel (ej: `https://plataforma-don-filete.vercel.app`).
4. Guarda los cambios. Render reiniciará el servidor para aplicar el cambio y permitir llamadas seguras desde tu dominio de Vercel.

### 2. Actualizar Google Cloud Console:
1. Accede a [Google Cloud Console](https://console.cloud.google.com/).
2. Ve a **APIs & Services** ➔ **Credentials** y edita tu ID de cliente OAuth 2.0.
3. En **Authorized JavaScript origins** y **Authorized redirect URIs**, añade la URL de Vercel:
   * `https://plataforma-don-filete.vercel.app`
4. Guarda los cambios y espera 2 minutos a que Google los propague.
