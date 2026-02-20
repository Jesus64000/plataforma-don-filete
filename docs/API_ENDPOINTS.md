# 🔌 API Endpoints Reference

Documentación de los endpoints disponibles en el backend de la plataforma.
**Base URL:** `/api`

## 🔐 Autenticación (`/auth`)

| Método | Endpoint | Descripción | Body Requerido | Auth? |
| :--- | :--- | :--- | :--- | :--- |
| POST | `/auth/login` | Iniciar sesión | `{ email, password }` | No |
| POST | `/auth/register` | Registro de clientes | `{ full_name, email, password }` | No |
| POST | `/auth/logout` | Cerrar sesión (Frontend logic) | - | No |
| POST | `/auth/change-password` | Cambiar contraseña estando logueado | `{ currentPassword, newPassword }` | **Sí** |
| POST | `/auth/forgot-password` | Solicitar link de recuperación | `{ email }` | No |
| PUT | `/auth/reset-password/:token` | Establecer nueva contraseña | `{ password }` | No |

## 👤 Usuarios (`/users`)

| Método | Endpoint | Descripción | Params/Body | Auth? |
| :--- | :--- | :--- | :--- | :--- |
| GET | `/users` | Listar todos los usuarios (Admin) | `?search=...` | **Sí (Admin)** |
| GET | `/users/profile` | Obtener perfil propio | - | **Sí** |
| PUT | `/users/profile` | Actualizar perfil propio | `{ phone, address, ci, ... }` | **Sí** |

## 🥩 Productos (`/products`)

| Método | Endpoint | Descripción | Body Requerido | Auth? |
| :--- | :--- | :--- | :--- | :--- |
| GET | `/products` | Listar productos (Público) | `?category=...` | No |
| GET | `/products/:id` | Detalle de producto | - | No |
| POST | `/products` | Crear producto | `FormData (name, price, image...)` | **Sí (Admin)** |
| PUT | `/products/:id` | Editar producto | `FormData` | **Sí (Admin)** |
| DELETE | `/products/:id` | Eliminar (soft delete) | - | **Sí (Admin)** |

## 🏷 Categorías (`/categories`)

| Método | Endpoint | Descripción | Body Requerido | Auth? |
| :--- | :--- | :--- | :--- | :--- |
| GET | `/categories` | Listar categorías activas | - | No |
| POST | `/categories` | Crear categoría | `{ name, icon }` | **Sí (Admin)** |
| PUT | `/categories/:id` | Editar categoría | `{ name, icon }` | **Sí (Admin)** |
| DELETE | `/categories/:id` | Eliminar categoría | - | **Sí (Admin)** |

## 📦 Pedidos (`/orders`)

| Método | Endpoint | Descripción | Body Requerido | Auth? |
| :--- | :--- | :--- | :--- | :--- |
| POST | `/orders` | Crear nuevo pedido | `{ items, receiver_info, method }` | **Sí** |
| GET | `/orders` | Listar pedidos (Admin) | `?status=...&date=...` | **Sí (Admin)** |
| GET | `/orders/mine` | Listar pedidos propios | - | **Sí** |
| GET | `/orders/:id/items` | Ver items de un pedido | - | **Sí** |
| PATCH | `/orders/:id` | Cambiar estado pedido | `{ status }` | **Sí (Admin)** |

## ⚙️ Configuración (`/config`)

| Método | Endpoint | Descripción | Auth? |
| :--- | :--- | :--- | :--- |
| GET | `/config` | Obtener configuración pública | No |
| PUT | `/config` | Actualizar configuración global | **Sí (Admin)** |

## 📊 Dashboard (`/dashboard`)

| Método | Endpoint | Descripción | Auth? |
| :--- | :--- | :--- | :--- |
| GET | `/dashboard/stats` | Obtener KPIs y gráficas | **Sí (Admin)** |
