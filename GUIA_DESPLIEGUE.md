# 🥩 Guía de Despliegue con Railway (Backend + BD) y Vercel (Frontend)

Esta guía explica paso a paso cómo desplegar la plataforma **Don Filete** utilizando la combinación más eficiente y profesional:

* **Railway.app** para alojar la **Base de Datos MySQL** y el **Servidor Express (Backend)**.
* **Vercel.com** para alojar la interfaz de usuario en **React/Vite (Frontend)**.

Esta combinación permite que la base de datos y el servidor se comuniquen de forma interna y súper rápida en Railway, mientras que Vercel se encarga de servir el frontend con la máxima velocidad a los clientes.

---

## 🗺️ Arquitectura de Despliegue

```mermaid
graph TD
    Client[Frontend: Vercel] -->|Peticiones HTTPS con VITE_API_URL| Server[Backend: Railway]
    Server -->|Conexión interna rápida| DB[(MySQL: Railway)]
    Server -->|Persiste imágenes| Volume[(Railway Volume)]
```

---

## 💾 Paso 1: Configurar la Base de Datos MySQL en Railway

1. Regístrate o inicia sesión en [Railway.app](https://railway.app/).
2. Haz clic en **New Project** -> **Provision MySQL**.
3. Railway creará un servicio MySQL en tu panel.
4. Entra al servicio **MySQL** recién creado y ve a la pestaña **Variables**. Allí encontrarás los datos de conexión que Railway genera automáticamente:
   - `MYSQLHOST`
   - `MYSQLUSER`
   - `MYSQLPASSWORD`
   - `MYSQLDATABASE`
   - `MYSQLPORT`

### 📥 Importar tus datos locales
1. Copia la variable `MYSQL_URL` o los datos individuales de la pestaña **Connect** -> **External Connection**.
2. Utiliza un gestor de base de datos como **DBeaver**, **TablePlus** o **HeidiSQL** para conectarte a la base de datos remota usando esos datos de conexión externos.
3. Exporta un volcado (dump SQL) de tu base de datos local e impórtalo en la base de datos de Railway para crear las tablas (`products`, `categories`, `orders`, `users`, etc.).

---

## 💻 Paso 2: Desplegar el Backend (Servidor Node/Express) en Railway

Dado que tu proyecto tiene tanto la carpeta `client` como `server` en el mismo repositorio, configuraremos Railway para que compile y ejecute únicamente la carpeta `server`.

1. En tu proyecto de Railway, haz clic en **+ New** -> **GitHub Repo** y selecciona tu repositorio.
2. Una vez añadido el servicio, entra a su configuración y realiza los siguientes ajustes:
   - **Settings -> General -> Root Directory:** Escribe **`server`** (esto le dice a Railway que corra el código desde la subcarpeta del servidor).
   - **Settings -> General -> Build Command:** Déjalo vacío o usa `npm install`.
   - **Settings -> General -> Start Command:** Escribe **`node index.js`** o **`npm start`**.
3. Ve a la pestaña **Variables** del servicio del Backend y agrega las siguientes variables de entorno:

| Variable | Valor / Referencia en Railway | Descripción |
| :--- | :--- | :--- |
| `PORT` | `3001` | Puerto donde escucha Express |
| `DB_HOST` | `${{MySQL.MYSQLHOST}}` | Enlace automático al host de tu MySQL en Railway |
| `DB_USER` | `${{MySQL.MYSQLUSER}}` | Enlace automático al usuario de MySQL |
| `DB_PASSWORD` | `${{MySQL.MYSQLPASSWORD}}` | Enlace automático a la contraseña de MySQL |
| `DB_NAME` | `${{MySQL.MYSQLDATABASE}}` | Enlace automático al nombre de la BD |
| `DB_PORT` | `${{MySQL.MYSQLPORT}}` | Enlace automático al puerto de MySQL |
| `RESEND_API_KEY` | *Tu API Key de Resend* | Para notificaciones por correo electrónico |
| `FROM_EMAIL` | `onboarding@resend.dev` o tu dominio | Correo emisor de notificaciones |
| `FROM_NAME` | `Don Filete Notificaciones` | Nombre del emisor |
| `FRONTEND_URL` | *La URL final de tu frontend en Vercel* | URL autorizada para CORS (ej. `https://don-filete.vercel.app`) |
| `GOOGLE_CLIENT_ID` | *Tu ID de cliente Google OAuth* | Para inicio de sesión con Google |

4. Railway compilará automáticamente el servicio y lo desplegará.
5. Ve a **Settings -> Environment -> Networking** del backend y haz clic en **Generate Domain**. Esto te generará una URL pública tipo `https://server-production-xxxx.up.railway.app`. **Guarda esta URL**, la necesitarás en el paso del Frontend.

### 🖼️ Configurar Persistencia de Imágenes (Railway Volumes)
Por defecto, los contenedores de Railway son efímeros. Si subes imágenes de productos, estas se borrarán al reiniciar el servidor. Para evitar esto:
1. En el panel de Railway, haz clic en el servicio de tu **Backend**.
2. Ve a la pestaña **Settings** y busca la sección **Volumes**.
3. Haz clic en **Add Volume**.
4. Nombra el volumen (ej. `uploads-volume`) y asígnale un tamaño (con 1GB o 2GB es más que suficiente para empezar).
5. En **Mount Path**, pon exactamente: **`/app/uploads`** (ya que definiste `server` como Root Directory, el servidor corre en la carpeta `/app` del contenedor y la carpeta de subidas se encuentra en `/app/uploads`).
6. Guarda los cambios. Ahora las imágenes de tus productos no se borrarán nunca, incluso tras nuevas actualizaciones de código.

---

## 🎨 Paso 3: Desplegar el Frontend (Vite/React) en Vercel

1. Inicia sesión en [Vercel.com](https://vercel.com/).
2. Haz clic en **Add New** -> **Project**.
3. Importa tu repositorio de GitHub.
4. En la configuración del proyecto, realiza los siguientes ajustes:
   - **Framework Preset:** Selecciona `Vite`.
   - **Root Directory:** Haz clic en **Edit** y selecciona la carpeta **`client`** (¡Súper importante! No debe ser la raíz del repositorio).
   - **Build and Output Settings:** Déjalos por defecto (comando de build: `npm run build`, carpeta de salida: `dist`).
5. Despliega la sección **Environment Variables** y agrega las siguientes variables:
   - **Key:** `VITE_API_URL`
   - **Value:** `https://server-production-xxxx.up.railway.app` (La URL pública que te dio Railway en el Paso 2, sin la barra `/` final).
   - **Key:** `VITE_GOOGLE_CLIENT_ID`
   - **Value:** *Tu ID de cliente Google OAuth*
6. Haz clic en **Deploy**.
7. Vercel compilará la aplicación y te proporcionará una URL pública (ej. `https://plataforma-don-filete.vercel.app`).

### 🔄 Configurar las Redirecciones en Vercel (React Router)
Dado que usas navegación con React Router, si un usuario refresca la página en una subruta (como `/productos` o `/admin`), Vercel devolverá un error `404 Not Found`.

Para solucionar esto:
1. Crea un archivo llamado `vercel.json` dentro de tu carpeta **`client`** (o en la carpeta `client/public` si prefieres que se copie intacto) con el siguiente contenido:
   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```
2. Sube este cambio a tu repositorio de GitHub y Vercel se volverá a desplegar automáticamente corrigiendo el problema de las rutas.

---

## 🔑 Paso 4: Actualizar Google OAuth (Si lo usas)

Para que el login con Google funcione en producción:
1. Entra a [Google Cloud Console](https://console.cloud.google.com/).
2. Selecciona tu proyecto y ve a **APIs & Services** -> **Credentials**.
3. Edita las credenciales de tu ID de cliente de OAuth 2.0.
4. En **Authorized JavaScript origins**, agrega la URL de producción que te dio Vercel (ej. `https://plataforma-don-filete.vercel.app`).
5. En **Authorized redirect URIs**, agrega la misma URL.
6. Guarda los cambios. Google puede tardar unos minutos en aplicar la nueva configuración.
