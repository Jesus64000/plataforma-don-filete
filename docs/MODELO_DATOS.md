# 🗄 Modelo de Datos (Esquema SQL)

La base de datos utilizada es **MySQL**. A continuación se detalla la estructura de las tablas principales y sus relaciones.

## 📊 Diagrama Entidad-Relación (Descripción)

1.  **Users** (Usuarios) pueden realizar **Orders** (Pedidos).
2.  **Orders** contienen múltiples **OrderItems** (Detalles).
3.  **Products** (Productos) pertenecen a una **Category** (Categoría).
4.  **OrderItems** relacionan un **Product** con una **Order**, guardando el precio histórico.

---

## 📋 Definición de Tablas

### 1. `users` (Usuarios y Administradores)
Almacena la información de todos los actores del sistema.

| Columna | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | BIGINT (PK) | Identificador único |
| `full_name` | VARCHAR(150) | Nombre completo |
| `email` | VARCHAR(100) | Correo electrónico (Único) |
| `password_hash` | VARCHAR(255) | Contraseña encriptada (Null para Google Auth) |
| `role` | ENUM | 'OWNER', 'ADMIN', 'EMPLOYEE', 'CUSTOMER' |
| `phone` | VARCHAR(20) | Número de contacto |
| `identification_id` | VARCHAR(20) | Cédula de Identidad (CI) |
| `is_active` | BOOLEAN | Estado de la cuenta (Soft delete) |
| `reset_password_token` | VARCHAR(255) | Token único para recuperación de contraseña |
| `reset_password_expires` | DATETIME | Fecha de expiración del token de recuperación |

### 2. `categories` (Categorías de Productos)
Clasificación del inventario (ej: Res, Cerdo, Pollo).

| Columna | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | INT (PK) | ID categoría |
| `name` | VARCHAR(50) | Nombre visible |
| `icon` | VARCHAR(50) | ID del ícono (React Icons) referenciado en Frontend |
| `is_active` | BOOLEAN | Si está visible en el catálogo |

### 3. `products` (Inventario)
Catálogo de items disponibles para la venta.

| Columna | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | BIGINT (PK) | ID producto |
| `category_id` | INT (FK) | Relación con tabla `categories` |
| `name` | VARCHAR(150) | Nombre del producto |
| `price` | DECIMAL(10,2) | Precio unitario actual |
| `stock_status` | ENUM | 'AVAILABLE', 'LOW_STOCK', 'OUT_OF_STOCK' |
| `image_url` | VARCHAR(255) | Ruta relativa de la imagen |

### 4. `orders` (Cabecera de Pedidos)
Registro principal de una venta.

| Columna | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | BIGINT (PK) | ID interno |
| `order_code` | VARCHAR(20) | Código legible (ej: ORD-17293) |
| `user_id` | BIGINT (FK) | Usuario que compró (Null si es invitado) |
| `status` | ENUM | 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED' |
| `total_amount` | DECIMAL | Monto total de la transacción |
| `delivery_method` | ENUM | 'DELIVERY', 'PICKUP' |
| `receiver_name` | VARCHAR | Nombre de quien recibe |
| `delivery_address` | TEXT | Dirección de envío |

### 5. `order_items` (Detalle de Pedidos)
Productos individuales dentro de un pedido. Es crucial para el histórico de precios.

| Columna | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | BIGINT (PK) | ID detalle |
| `order_id` | BIGINT (FK) | Relación con el pedido |
| `product_id` | BIGINT (FK) | Relación con el producto |
| `quantity` | DECIMAL | Cantidad comprada (Soporta decimales para KGs) |
| `unit_price_snapshot` | DECIMAL | Precio del producto **en el momento de la compra** |
| `subtotal` | DECIMAL | quantity * unit_price_snapshot |

### 6. `config` (Configuración Global)
Tabla clave-valor p (o de fila única) para configuraciones dinámicas del sistema (Banners, Teléfonos, Colores).

---

## 📝 Notas de Diseño
*   **Precios Históricos:** La tabla `order_items` guarda el precio (`unit_price_snapshot`) para que, si un producto cambia de precio en el futuro, los reportes de ventas pasadas no se alteren.
*   **Soft Delete:** Se prefiere usar columnas `is_active` en lugar de `DELETE` físico para mantener integridad referencial histórica.
