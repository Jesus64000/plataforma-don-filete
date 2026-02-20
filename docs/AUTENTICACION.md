# 🔐 Autenticación y Seguridad

Este documento detalla cómo se maneja la seguridad, el acceso y los roles dentro de la plataforma.

## Mecanismo de Autenticación
El sistema utiliza **JWT (JSON Web Keys)** para la autenticación sin estado (stateless).

1.  **Login:** Cuando un usuario envía sus credenciales (`email` + `password`) al endpoint `/auth/login`, el servidor las valida contra la base de datos (usando `bcrypt` para comparar hashes).
2.  **Generación de Token:** Si las credenciales son válidas, el servidor firma un token JWT que contiene:
    *   `id`: ID del usuario.
    *   `role`: Rol del usuario (ej: 'ADMIN', 'CUSTOMER').
    *   `exp`: Tiempo de expiración.
3.  **Almacenamiento:** El frontend recibe el token y, por defecto, lo almacena en `localStorage` o en memoria (Context API).
4.  **Peticiones Autenticadas:** Para cada petición a una ruta protegida (ej: crear pedido, panel admin), el frontend envía el token en el header HTTP:
    `Authorization: Bearer <TOKEN>`

## 🛡 Roles y Permisos (RBAC)

El sistema implementa un Control de Acceso Basado en Roles (RBAC) simplificado.

### 1. Rol: CUSTOMER (Cliente)
*   **Acceso:** Catálogo público, Carrito, Checkout.
*   **Rutas Protegidas:**
    *   `/profile`: Ver y editar sus propios datos.
    *   `/orders/mine`: Ver solo su historial de pedidos.
    *   Crear pedidos nuevos.

### 2. Rol: EMPLOYEE (Empleado)
*   **Acceso:** Panel Administrativo (limitado).
*   **Capacidades Exclusivas:**
    *   **Redirección Automática:** Al iniciar sesión, el sistema redirige automáticamente al empleado al Dashboard, omitiendo la tienda pública.
    *   Gestión de **Inventario (Productos)**: Ver, crear y editar items.
    *   Gestión de **Pedidos**: Ver listado y cambiar estados (Confirmar, Completar).
    *   *Restricción:* No tiene acceso a configuración global ni gestión de usuarios avanzados (dependiendo de la configuración específica).

### 3. Rol: ADMIN (Administrador)
*   **Acceso:** Todo lo del Cliente + Panel Administrativo Completo.
*   **Capacidades Exclusivas:**
    *   Dashboard de métricas.
    *   Crear/Editar/Borrar Productos y Categorías.
    *   Ver todos los pedidos de todos los usuarios.
    *   Cambiar estados de pedidos (Aprobar, Cancelar).
    *   Acceso a la lista de usuarios.
    *   Modificar configuración global del sitio.

## 🔒 Protección de Rutas (Frontend & Middleware)

### En el Backend (`server/middlewares/authMiddleware.js`)
Existen funciones que interceptan las peticiones:
*   `verifyToken`: Decodifica el JWT.
*   `isAdmin`: Verifica `req.user.role === 'ADMIN'`.
*   *(Nuevo)* Control de roles específicos en endpoints de productos/pedidos para permitir acceso a `EMPLOYEE`.

### En el Frontend (`client/src/App.jsx`)
*   **Redirección por Rol:**
    *   Si el usuario es `EMPLOYEE`, el login exitoso lo redirige a `/admin-dashboard`.
    *   Los enlaces de perfil en la navegación también redirigen al panel administrativo para este rol.
*   **Guardias de Ruta (`AdminRoute`):**
    *   Protege las rutas `/admin/*`.
    *   Verifica si el usuario tiene rol `ADMIN` o `EMPLOYEE` (según la sección) antes de renderizar el componente.

## 🔑 Manejo de Contraseñas

### Almacenamiento Seguro
*   Nunca se guardan contraseñas en texto plano.
*   Se utiliza **Bcrypt** con un *salt* automático para hashear las contraseñas al registrarse o cambiarlas.

### Recuperación de Contraseña (Forgot Password)
El sistema implementa un flujo seguro de recuperación vía correo electrónico:
1.  **Solicitud**: El usuario ingresa su email en la pantalla de "Olvidé contraseña".
2.  **Token**: El servidor genera un token único y temporal (expira en 1 hora) y lo guarda en la base de datos.
3.  **Correo**: Se envía un email al usuario con un enlace que contiene dicho token (ej: `.../reset-password/TOKEN123`).
4.  **Restablecimiento**: Al hacer clic, el usuario accede a una pantalla donde puede ingresar su nueva contraseña. El servidor valida que el token exista y no haya expirado antes de actualizar el hash.

## 🛡 Roles y Permisos (RBAC)
