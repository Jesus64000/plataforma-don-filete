# 🥩 Guía Completa de Despliegue: Railway (BD + Backend) y Vercel (Frontend)

Esta guía detalla el proceso completo para subir la plataforma **Don Filete** a producción partiendo desde tu entorno de desarrollo local (donde utilizas **XAMPP** para la base de datos).

El despliegue se divide en:
1. **GitHub:** Repositorio para almacenar y conectar tu código.
2. **Railway (MySQL):** Reemplazo de tu base de datos local de XAMPP en la nube.
3. **Railway (Backend):** Servidor Express que procesa la lógica y se conecta a MySQL.
4. **Vercel (Frontend):** Interfaz de usuario en React/Vite rápida y optimizada.

---

## 🗺️ Arquitectura del Sistema en Producción

```mermaid
graph TD
    Client[Frontend: Vercel] -->|Peticiones HTTPS con VITE_API_URL| Server[Backend: Railway]
    Server -->|Conexión interna rápida| DB[(MySQL: Railway)]
    Server -->|Persiste imágenes subidas| Volume[(Railway Volume)]
```

---

## 📋 Fase 1: Subir el proyecto a GitHub

Tanto Vercel como Railway se conectan directamente a tu cuenta de GitHub para compilar el código automáticamente cada vez que hagas un cambio.

1. Abre tu navegador y ve a [GitHub](https://github.com/). Inicia sesión o regístrate.
2. Haz clic en el botón **New** para crear un nuevo repositorio.
3. Configura el repositorio:
   * **Repository name:** `plataforma-don-filete`
   * **Public/Private:** Elige el que prefieras (público o privado).
   * **IMPORTANTE:** No marques ninguna casilla para añadir README, `.gitignore` o licencia, ya que tu proyecto local ya los incluye.
4. Haz clic en **Create repository**.
5. Abre la terminal en la carpeta principal de tu proyecto local en tu PC y ejecuta estos comandos en orden:
   ```bash
   git init
   git add .
   git commit -m "Preparado para producción en Railway y Vercel"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git  # Reemplaza con tu enlace de GitHub
   git push -u origin main
   ```

---

## 💾 Fase 2: Migrar la Base de Datos de XAMPP a Railway

Dado que en producción no podemos usar el `localhost` de tu XAMPP, crearemos un servidor MySQL en la nube usando Railway y migraremos tus datos.

### 1. Crear el servicio de base de datos en Railway
1. Regístrate o inicia sesión en [Railway.app](https://railway.app/) usando tu cuenta de GitHub.
2. Haz clic en **New Project** (Nuevo proyecto).
3. Selecciona la opción **Provision MySQL**.
4. Railway creará una caja en pantalla que representa tu base de datos MySQL en la nube.
5. Haz clic en esa caja de **MySQL** y ve a la pestaña **Variables**. Allí verás tus credenciales de acceso privadas:
   * `MYSQLHOST`
   * `MYSQLUSER`
   * `MYSQLPASSWORD`
   * `MYSQLDATABASE`
   * `MYSQLPORT`

### 2. Exportar tu base de datos desde XAMPP (phpMyAdmin)
1. Abre el panel de control de **XAMPP** en tu PC y asegúrate de que el módulo de **MySQL** esté encendido (`Start`).
2. Entra a tu phpMyAdmin local abriendo en tu navegador: `http://localhost/phpmyadmin/`.
3. En el menú de la izquierda, selecciona la base de datos de tu proyecto (normalmente `don_filete_db`).
4. Haz clic en la pestaña **Exportar** (Export) en el menú superior.
5. Selecciona el método de exportación **Rápido** (Quick) y formato **SQL**.
6. Haz clic en **Exportar** (o *Continuar*). Se descargará un archivo `.sql` en tu ordenador (ej: `don_filete_db.sql`).

### 3. Importar los datos a tu base de datos en la nube (Railway)
1. En el panel de Railway, haz clic en el servicio de **MySQL**.
2. Ve a la pestaña **Connect** y copia la línea que dice **Private Connection String** o **External Connection String**.
3. Abre un gestor de base de datos en tu PC (se recomiendan **DBeaver** o **TablePlus** para conexiones externas, ya que el phpMyAdmin local de XAMPP no permite conectarse a bases de datos remotas fácilmente).
4. Configura una nueva conexión en el gestor usando las credenciales externas de tu MySQL de Railway (Host, Usuario, Puerto, Contraseña y Nombre de Base de Datos).
5. Abre el archivo `.sql` que exportaste de tu phpMyAdmin local y ejecútalo sobre la base de datos de Railway. Esto creará la estructura y los datos correspondientes en la nube.

---

## 💻 Fase 3: Desplegar el Backend (Servidor Express) en Railway

Configuraremos el servidor Express para que corra desde la carpeta `/server` de tu repositorio y se conecte a la base de datos de Railway.

### 1. Añadir el servicio de backend
1. En tu proyecto de Railway, haz clic en **+ New** (o **Add Service**) y selecciona **GitHub Repo**.
2. Vincula tu repositorio `plataforma-don-filete`.
3. Verás una nueva caja de servicio en tu panel. Haz clic sobre ella.

### 2. Configurar la carpeta y el arranque del servidor
1. Dentro del servicio de tu backend, ve a la pestaña **Settings** (Configuración).
2. En la sección **General**, busca **Root Directory** y cámbialo a: `server` (esto le dice a Railway que compile y ejecute la aplicación dentro de la subcarpeta del servidor).
3. Asegúrate de que el **Start Command** esté vacío o configurado como `node index.js` o `npm start` (se autodetecta desde el `package.json` de la carpeta `server`).

### 3. Agregar las Variables de Entorno del Backend
1. Ve a la pestaña **Variables** de tu backend.
2. Agrega las siguientes variables para conectar de forma interna la base de datos MySQL (Railway sincroniza estos valores de manera automática):
   * `PORT` = `3001`
   * `DB_HOST` = `${{MySQL.MYSQLHOST}}`
   * `DB_USER` = `${{MySQL.MYSQLUSER}}`
   * `DB_PASSWORD` = `${{MySQL.MYSQLPASSWORD}}`
   * `DB_NAME` = `${{MySQL.MYSQLDATABASE}}`
   * `DB_PORT` = `${{MySQL.MYSQLPORT}}`
3. Agrega las variables correspondientes a tus servicios externos:
   * `RESEND_API_KEY` = *(Tu API Key de Resend para correos)*
   * `FROM_EMAIL` = `onboarding@resend.dev`
   * `FROM_NAME` = `Don Filete Notificaciones`
   * `GOOGLE_CLIENT_ID` = *(Tu ID de Google login)*
   * `FRONTEND_URL` = *(Déjala temporalmente como `https://placeholder.com`. La actualizaremos en la Fase 5)*

### 4. Habilitar la URL pública del Backend
1. Ve a la pestaña **Settings** del backend.
2. En la sección **Networking**, busca **Public Domain** y haz clic en **Generate Domain**.
3. Railway te asignará un enlace permanente (ej: `https://server-production-xxxx.up.railway.app`). **Copia este enlace**, lo necesitaremos en el paso de Vercel.

### 5. Configurar el Almacenamiento Persistente para Imágenes (Muy Importante)
Los servidores en la nube eliminan los archivos nuevos cada vez que se reinician o actualizan. Para evitar que las fotos de tus productos desaparezcan, crearemos un "Volumen":
1. En la pestaña **Settings** de tu backend en Railway, busca la sección **Volumes**.
2. Haz clic en **Add Volume**.
3. Ponle un nombre (ej. `uploads`) y asígnale un tamaño (ej. `2 GB`).
4. En **Mount Path**, escribe exactamente: `/app/uploads` (al compilar la carpeta `server`, el código corre en la ruta raíz del contenedor y las imágenes se guardarán de forma permanente en este volumen).
5. Guarda los cambios.

---

## 🎨 Fase 4: Desplegar el Frontend (React/Vite) en Vercel

Desplegaremos la aplicación React y la conectaremos con la URL pública de tu backend de Railway.

1. Ve a [Vercel.com](https://vercel.com/) e inicia sesión vinculando tu cuenta de GitHub.
2. Haz clic en **Add New...** -> **Project**.
3. Importa tu repositorio `plataforma-don-filete`.
4. En la pantalla de configuración del proyecto:
   * **Framework Preset:** Selecciona `Vite`.
   * **Root Directory:** Haz clic en **Edit** y selecciona la carpeta **`client`** (¡Imprescindible! No selecciones la raíz del repositorio).
5. Abre la pestaña **Environment Variables** y agrega:
   * **Key:** `VITE_API_URL` | **Value:** `https://server-production-xxxx.up.railway.app` (La URL pública que te dio Railway en el Paso 4 de la Fase 3, sin barra `/` al final).
   * **Key:** `VITE_GOOGLE_CLIENT_ID` | **Value:** *(Tu ID de cliente de Google)*
6. Haz clic en **Deploy**.
7. Vercel compilará tu aplicación y te dará tu dominio público definitivo (ej: `https://plataforma-don-filete.vercel.app`). **Copia esta URL del frontend**.

> [!NOTE]
> En la carpeta `client` ya cuentas con el archivo `vercel.json` configurado. Esto evitará que aparezca un error 404 al recargar el navegador en las rutas internas de tu aplicación.

---

## 🔗 Fase 5: Conexiones de Seguridad Finales

### 1. Permitir comunicación en el Backend (CORS)
1. Vuelve a tu panel de **Railway**.
2. Selecciona el servicio de tu **Backend** y ve a la pestaña **Variables**.
3. Busca la variable **`FRONTEND_URL`** y edita su valor reemplazándola por la URL de producción que te dio Vercel (ej: `https://plataforma-don-filete.vercel.app`).
4. Railway reiniciará el servidor de forma automática para aplicar el cambio y permitir las llamadas seguras desde tu frontend.

### 2. Autorizar el inicio de sesión con Google (Google OAuth)
Si usas Google Login, debes registrar la URL de Vercel para evitar errores de origen no autorizado (`origin_mismatch`):
1. Accede a [Google Cloud Console](https://console.cloud.google.com/).
2. Ve al menú **APIs & Services** -> **Credentials**.
3. Edita las credenciales de tu **ID de cliente de OAuth 2.0**.
4. En la sección **Authorized JavaScript origins**, añade la URL definitiva de Vercel.
5. Haz clic en **Save** para confirmar. (El cambio de Google puede tardar hasta 5 minutos en propagarse).
