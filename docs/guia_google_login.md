# Guía de Configuración: Inicio de Sesión con Google

Esta guía detalla los pasos necesarios para habilitar el inicio de sesión con Google en la Plataforma Don Filete. Sigue estas instrucciones para obtener las credenciales requeridas.

---

## Fase 1: Crear el Proyecto en Google Cloud

1. Ingresa a la [Consola de Google Cloud](https://console.cloud.google.com/) con tu cuenta de Google.
2. En la barra superior (junto al logo de Google Cloud), haz clic en el selector de proyectos y luego en el botón **Nuevo Proyecto** (New Project).
3. Asigna un nombre a tu proyecto (ejemplo: `Don Filete App`) y haz clic en **Crear**.
4. Una vez creado, asegúrate de tener este nuevo proyecto seleccionado en el menú superior.

---

## Fase 2: Configurar la Pantalla de Consentimiento OAuth

La pantalla de consentimiento es lo que verán los usuarios cuando intenten iniciar sesión con Google (donde se les pide permiso para compartir su email y nombre).

1. En el menú de navegación izquierdo (icono de tres líneas), ve a **APIs y Servicios** > **Pantalla de consentimiento de OAuth** (OAuth consent screen).
2. Selecciona el tipo de usuario **Externo** (External) y haz clic en **Crear**.
3. Rellena la información de la aplicación:
   - **Nombre de la aplicación**: `Don Filete`
   - **Correo electrónico de asistencia al usuario**: Tu correo o el correo de soporte.
   - **Logotipo de la aplicación**: (Opcional) Sube el logo de Don Filete.
   - **Página principal de la aplicación**: La URL de tu tienda (si ya está en producción).
   - **Datos de contacto del desarrollador**: Tu correo electrónico.
4. Haz clic en **Guardar y Continuar**.
5. En la sección de *Permisos (Scopes)*, no necesitas añadir nada especial, haz clic en **Guardar y Continuar**.
6. En la sección de *Usuarios de prueba*, si la app no está publicada, puedes añadir tu propio correo para hacer pruebas. Haz clic en **Guardar y Continuar**.
7. Revisa el resumen y haz clic en **Volver al Panel**.
8. Una vez en el panel, haz clic en el botón **Publicar la aplicación** (Publish App) para que cualquier persona pueda usarla, y confirma.

---

## Fase 3: Crear las Credenciales (Client ID)

1. En el menú izquierdo, ve a **APIs y Servicios** > **Credenciales** (Credentials).
2. Haz clic en el botón superior que dice **+ CREAR CREDENCIALES** y selecciona **ID de cliente de OAuth** (OAuth client ID).
3. En la lista desplegable *Tipo de aplicación*, selecciona **Aplicación web** (Web application).
4. Ponle un nombre para identificarlo, por ejemplo: `Web Client Don Filete`.
5. En la sección **Orígenes de JavaScript autorizados** (Authorized JavaScript origins), debes hacer clic en *Añadir URI* y colocar la dirección de tu página.
   - Para desarrollo local, añade: `http://localhost:5173`
   - Para producción, añade tu dominio real: `https://donfilete.com` (o el que uses).
   *(Nota: Asegúrate de que las URLs no terminen en `/`, es decir, usa `http://localhost:5173` y no `http://localhost:5173/`)*
6. (No es necesario rellenar la sección de "URIs de redireccionamiento autorizados" para este tipo de integración).
7. Haz clic en **Crear**.
8. Te aparecerá una ventana emergente con tu **ID de cliente** (una cadena larga de texto y números que termina en `.apps.googleusercontent.com`).
   - Copia este **ID de cliente**. (No necesitas el Secreto del cliente).

---

## Fase 4: Configurar el Proyecto (Variables de Entorno)

Con el **ID de cliente** copiado, debes ir a los archivos del código fuente de la plataforma y colocarlo en los archivos de configuración (`.env`).

### En el Frontend (`client/.env`):
Abre o crea el archivo `.env` dentro de la carpeta `client` y añade la siguiente línea:
```env
VITE_GOOGLE_CLIENT_ID=pega-tu-id-de-cliente-aqui.apps.googleusercontent.com
```

### En el Backend (`server/.env`):
Abre el archivo `.env` dentro de la carpeta `server` y añade la siguiente línea:
```env
GOOGLE_CLIENT_ID=pega-tu-id-de-cliente-aqui.apps.googleusercontent.com
```

---

## Fase 5: Reiniciar el Sistema
Una vez guardados los archivos `.env`, asegúrate de reiniciar los servidores (tanto el frontend como el backend) para que los cambios surtan efecto.

¡Listo! El botón de "Iniciar sesión con Google" ya debería estar 100% funcional en la plataforma Don Filete.
