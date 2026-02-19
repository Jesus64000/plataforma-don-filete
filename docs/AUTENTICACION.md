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

### 2. Rol: ADMIN (Administrador)
*   **Acceso:** Todo lo del Cliente + Panel Administrativo.
*   **Capacidades Exclusivas:**
    *   Dashboard de métricas.
    *   Crear/Editar/Borrar Productos y Categorías.
    *   Ver todos los pedidos de todos los usuarios.
    *   Cambiar estados de pedidos (Aprobar, Cancelar).
    *   Acceso a la lista de usuarios.
    *   Modificar configuración global del sitio.

## 🔒 Protección de Rutas (Middleware)

En el backend (`server/middlewares/authMiddleware.js`), existen funciones que interceptan las peticiones:

*   `verifyToken`: Decodifica el JWT y adjunta el usuario a la `req`. Si falla, devuelve 401 Unauthorized.
*   `isAdmin`: Verifica que `req.user.role === 'ADMIN'`. Si no, devuelve 403 Forbidden.

## 🔑 Manejo de Contraseñas

*   Nunca se guardan contraseñas en texto plano.
*   Se utiliza **Bcrypt** con un *salt* automático para hashear las contraseñas al registrarse o cambiarlas.
