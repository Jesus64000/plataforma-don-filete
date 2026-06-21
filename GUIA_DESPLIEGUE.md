# 🥩 Guía de Despliegue para el Cliente: Railway (BD + Backend) y Vercel (Frontend)

Esta guía explica paso a paso cómo desplegar la plataforma **Don Filete** en tus propias cuentas de producción de **Railway** (Base de Datos + Backend) y **Vercel** (Frontend).

---

## 🗺️ Arquitectura de Despliegue en Producción

```mermaid
graph TD
    Client[Frontend: Vercel] -->|Peticiones HTTPS con VITE_API_URL| Server[Backend: Railway]
    Server -->|Conexión interna rápida| DB[(MySQL: Railway)]
    Server -->|Persiste imágenes subidas| Volume[(Railway Volume)]
```

---

## 📋 Fase 1: Subir el Código a tu Cuenta de GitHub

Tanto Railway como Vercel necesitan conectarse a tu cuenta de GitHub para compilar y desplegar la aplicación automáticamente.

1. Crea una cuenta en [GitHub](https://github.com/) (o inicia sesión).
2. Haz clic en **New** (Nuevo repositorio) en la esquina superior izquierda.
3. Escribe el nombre del repositorio: `plataforma-don-filete`. Puedes elegir si es **Público** o **Privado**.
4. **IMPORTANTE:** No marques ninguna casilla para añadir README, `.gitignore` o licencias (el código ya contiene todos los archivos necesarios).
5. Haz clic en **Create repository**.
6. Abre una terminal (CMD o Git Bash) en tu computadora en la carpeta principal del proyecto y ejecuta estos comandos en orden:
   ```bash
   git init
   git add .
   git commit -m "Preparado para producción"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/plataforma-don-filete.git  # Reemplaza con tu enlace de GitHub
   git push -u origin main
   ```

---

## 💾 Fase 2: Configurar e Importar la Base de Datos en Railway

Dado que los navegadores bloquean la importación de scripts SQL muy largos, utilizaremos un asistente de importación automático basado en Node.js que ya está incluido en el código.

### 1. Crear el servicio MySQL en Railway
1. Regístrate en [Railway.app](https://railway.app/) usando tu cuenta de GitHub.
2. En tu panel principal, haz clic en **New Project** y selecciona **Provision MySQL**.
3. Railway creará una caja llamada **MySQL** en tu pantalla. Haz clic en ella.
4. Ve a la pestaña **Variables** (la cuarta opción en el menú superior derecho).
5. Busca y copia el valor completo de la variable llamada:
   * **`MYSQL_PUBLIC_URL`** (Es un enlace que empieza con `mysql://root:...`).

### 2. Configurar la conexión local para la importación
1. En tu computadora, ve a la carpeta del proyecto y entra en el directorio **`server`**.
2. Abre o crea un archivo llamado **`.env`** (puedes duplicar el archivo `.env.example` y renombrarlo a `.env`).
3. Añade la variable que copiaste:
   ```env
   MYSQL_PUBLIC_URL=pega_aqui_el_enlace_MYSQL_PUBLIC_URL_de_railway
   ```

### 3. Ejecutar el asistente de importación
1. Abre tu consola/terminal en la carpeta **`server`** de tu proyecto.
2. Ejecuta los siguientes comandos para descargar las dependencias de base de datos e importar automáticamente todo tu archivo `.sql` limpio:
   ```bash
   npm install
   node import_db.js
   ```
3. El script se conectará a tu base de datos de Railway, limpiará cualquier tabla anterior e importará la estructura y todos los datos iniciales de Don Filete. Verás el mensaje: *"¡Base de datos importada exitosamente en Railway!"* al finalizar.

---

## 💻 Fase 3: Desplegar el Backend (Servidor Node/Express) en Railway

El backend procesará las solicitudes y se conectará con la base de datos de forma rápida dentro de Railway.

### 1. Añadir el servicio
1. En tu panel de Railway, haz clic en **+ New** (o **Add Service**) y selecciona **GitHub Repo**.
2. Conecta tu repositorio `plataforma-don-filete`.
3. Haz clic sobre la nueva caja de servicio que se ha creado para tu código.

### 2. Configurar el directorio y el comando de arranque
1. Entra a la pestaña **Settings** (Configuración) de ese servicio.
2. En la sección **Source** (Fuente), haz clic en el texto azul **`Add Root Directory`** y escribe: **`server`** (esto le indica a Railway que debe compilar y construir el código ubicado en la subcarpeta del servidor).
3. En la sección **Deploy** (Desplegar), busca el campo **`Custom Start Command`** y escribe: **`npm start`** (¡Cuidado! Asegúrate de escribir `npm start` completo, ya que escribir `npm star` con un error tipográfico hará que el despliegue falle).


### 3. Configurar las Variables de Entorno en el panel de Railway
1. Ve a la pestaña **Variables** del servicio de tu Backend.
2. Agrega las siguientes variables para conectar de forma interna la base de datos MySQL (Railway sincroniza estos valores de manera automática entre los contenedores):
   * **`DB_HOST`** = `${{MySQL.MYSQLHOST}}`
   * **`DB_USER`** = `${{MySQL.MYSQLUSER}}`
   * **`DB_PASSWORD`** = `${{MySQL.MYSQLPASSWORD}}`
   * **`DB_NAME`** = `${{MySQL.MYSQLDATABASE}}`
   * **`DB_PORT`** = `${{MySQL.MYSQLPORT}}`

   > [!NOTE]
   > No es necesario agregar la variable `PORT`. Railway la configura automáticamente en el puerto `8080` de manera interna.

3. Agrega las variables correspondientes a tus servicios de correo electrónico:

   **Opción A: Si usas SMTP / Gmail (Ej. tu configuración actual):**
   * **`SMTP_HOST`** = `smtp.gmail.com`
   * **`SMTP_PORT`** = `587`
   * **`SMTP_EMAIL`** = *Tu correo de Gmail (ej: tu_correo@gmail.com)*
   * **`SMTP_PASSWORD`** = *Tu contraseña de aplicación de Google de 16 letras*
   * **`FROM_EMAIL`** = *El mismo correo de tu Gmail (no lo dejes vacío)*
   * **`FROM_NAME`** = `Don Filete Notificaciones`

   > [!IMPORTANT]
   > Si usas esta opción, asegúrate de **borrar por completo** la variable `RESEND_API_KEY` del panel de Railway si existe. Si la dejas creada (incluso vacía o con texto de ejemplo), el backend intentará usar Resend en lugar de Gmail y fallará.

   **Opción B: Si prefieres usar Resend:**
   * **`RESEND_API_KEY`** = *Tu API Key de Resend*
   * **`FROM_EMAIL`** = `onboarding@resend.dev` o tu dominio verificado
   * **`FROM_NAME`** = `Don Filete Notificaciones`

   **Variables generales obligatorias:**
   * **`JWT_SECRET`** = *Una cadena de texto aleatoria para firmar las sesiones (ej: 08av6eyovdh1uwp...)*
   * **`GOOGLE_CLIENT_ID`** = *Tu ID de Google OAuth*
   * **`FRONTEND_URL`** = *Tu URL de producción en Vercel (ej: `https://plataforma-don-filete.vercel.app`). Temporalmente puedes poner `https://placeholder.com` y actualizarla en la Fase 5.*

### 4. Habilitar la URL pública del Backend
1. Ve a la pestaña **Settings** del backend.
2. En la sección **Networking**, bajo **Public Networking**, haz clic en el botón de color púrpura **Generate Domain**.
3. Railway te asignará un enlace permanente (ej: `https://plataforma-don-filete-production.up.railway.app`).
4. **IMPORTANTE:** Haz clic sobre el dominio generado y asegúrate de que el puerto de escucha (**Target Port**) esté configurado en **`8080`** (es el valor por defecto de Railway y coincide con el puerto en el que corre el servidor).
5. Copia este enlace (completo, empezando con `https://`), lo necesitaremos en el paso de Vercel.

### 5. Configurar el Almacenamiento Persistente para Imágenes (Volumen)
Dado que los contenedores de Railway eliminan los archivos subidos al actualizarse o reiniciarse, necesitamos un disco duro persistente para conservar las imágenes de tus productos:
1. En la pestaña **Settings** de tu backend, busca la sección **Volumes**.
2. Haz clic en **Add Volume**.
3. Ponle un nombre (ej: `uploads`) y asígnale un tamaño (con `2 GB` es más que suficiente).
4. En **Mount Path**, escribe exactamente: **`/app/uploads`**.
5. Guarda los cambios.

---

## 🎨 Fase 4: Desplegar el Frontend (React/Vite) en Vercel

Desplegaremos el cliente y lo conectaremos a la API pública de tu backend de Railway.

1. Ve a [Vercel.com](https://vercel.com/) e inicia sesión con tu cuenta de GitHub.
2. Haz clic en **Add New...** -> **Project**.
3. Importa tu repositorio `plataforma-don-filete`.
4. En la configuración del proyecto:
   * **Framework Preset:** Selecciona `Vite`.
   * **Root Directory:** Haz clic en **Edit** y selecciona la carpeta **`client`** (¡Muy importante! No debe ser la raíz del repositorio).
5. Abre la sección **Environment Variables** y agrega:
   * **Key:** `VITE_API_URL` | **Value:** `https://server-production-xxxx.up.railway.app` (La URL pública que te dio Railway en el Paso 4 de la Fase 3, sin barra `/` al final).
   * **Key:** `VITE_GOOGLE_CLIENT_ID` | **Value:** *(Tu ID de cliente de Google OAuth)*
6. Haz clic en **Deploy**.
7. Vercel compilará la aplicación y te dará tu dominio público definitivo (ej: `https://plataforma-don-filete.vercel.app`). **Copia esta URL del frontend**.

> [!NOTE]
> El proyecto ya incluye un archivo `client/vercel.json` en la carpeta `client`. Esto evita que aparezca un error 404 cuando los usuarios recarguen páginas secundarias de la web.

---

## 🔗 Fase 5: Conexiones de Seguridad Finales

### 1. Permitir llamadas CORS en el Backend
1. Regresa a tu panel de **Railway**.
2. Entra al servicio del **Backend** -> pestaña **Variables**.
3. Busca la variable **`FRONTEND_URL`** y edita su valor pegando la URL de producción definitiva que te dio Vercel (ej: `https://plataforma-don-filete.vercel.app`).
4. Railway se reiniciará automáticamente para aplicar la configuración.

### 2. Configurar Google Login (OAuth 2.0)
Si utilizas Google Login en tu aplicación, debes autorizar tu nuevo dominio de producción:
1. Accede a [Google Cloud Console](https://console.cloud.google.com/).
2. Ve a **APIs & Services** -> **Credentials**.
3. Selecciona tu ID de cliente OAuth 2.0 y haz clic en editar.
4. En **Authorized JavaScript origins**, añade la URL de producción de Vercel.
5. En **Authorized redirect URIs**, añade también tu URL de Vercel.
6. Guarda los cambios. (Google puede demorar un par de minutos en aplicar el cambio).
