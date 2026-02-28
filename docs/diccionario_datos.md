# 🗄 Diccionario de Datos: Estructura MySQL

Esquema de las tablas y campos relacionales diseñados para albergar la **Plataforma Don Filete**.

> **Motor de Base de Datos:** `MySQL 8.0+ (InnoDB Engine)`  
> **Cotejamiento (Collation):** `utf8mb4_unicode_ci`

---

## 📋 Diagrama Rápido de Relaciones

1. **Usuarios (`users`)** efectúan **Compras (`orders`)**.
2. Una **Compra (`orders`)** posee muchos **Artículos (`order_items`)**.
3. El **Artículo de una Compra (`order_items`)** nace de un **Producto Base (`products`)**.
4. Un **Producto Base (`products`)** debe pertenecer a una familia: **Categoría (`categories`)**.
5. Hay un registro omnipresente: **Configuración Global (`store_config`)**.

---

## 🧾 1. Tabla: `users` (El Recurso Humano y de Clientela)

Regula el acceso y categoriza el nivel del individuo dentro de la plataforma.

| Campo               | Tipo SQL       | Descripción Tecnológica                                           |
| :------------------ | :------------- | :---------------------------------------------------------------- |
| `id`                | `BIGINT (PK)`  | Primary Key. Auto Incremental.                                    |
| `full_name`         | `VARCHAR(150)` | Nombre completo personal o de facturación.                        |
| `email`             | `VARCHAR(100)` | Correo único de logueo. Modificado a minúsculas en backend.       |
| `password_hash`     | `VARCHAR(255)` | Salt & Hash de **bcryptjs**. (Admite `NULL` para Auth de Google). |
| `role`              | `ENUM`         | Roles: `'OWNER'`, `'ADMIN'`, `'EMPLOYEE'`, `'CUSTOMER'`.          |
| `phone`             | `VARCHAR(20)`  | Número de contacto local.                                         |
| `identification_id` | `VARCHAR(20)`  | Cédula de Identidad, RIF o DNI.                                   |
| `is_active`         | `BOOLEAN`      | `1` Activo. `0` Eliminado lógicamente (Soft Delete).              |
| `created_at`        | `TIMESTAMP`    | Fecha inmutable de ingreso e inauguración del perfil.             |

---

## 🍔 2. Tabla: `products` (El Catálogo)

Vitrina virtual de toda la mercancía existente.

| Campo          | Tipo SQL        | Descripción Tecnológica                                        |
| :------------- | :-------------- | :------------------------------------------------------------- |
| `id`           | `BIGINT (PK)`   | Primary Key. Auto Incremental.                                 |
| `category_id`  | `INT (FK)`      | _Clave Foránea_ apuntando a la familia de `categories`.        |
| `name`         | `VARCHAR(150)`  | Título Comercial (Ej: "Bistec de Primera").                    |
| `price`        | `DECIMAL(10,2)` | Precio Fijo Internacional (**USD Puro**).                      |
| `unit_type`    | `ENUM`          | Valores: `'KG'`, `'UNIT'`. Condiciona el ticket térmico final. |
| `stock_status` | `ENUM`          | Estados: `'AVAILABLE'`, `'LOW_STOCK'`, `'OUT_OF_STOCK'`.       |
| `image_url`    | `VARCHAR(255)`  | Ruta estática hacia la foto en la terminal de `uploads/`.      |

---

## 🛻 3. Tabla: `orders` (El Expediente del Pedido)

Cabecera general del movimiento de mercancía de ese momento.

| Campo             | Tipo SQL        | Descripción Tecnológica                                              |
| :---------------- | :-------------- | :------------------------------------------------------------------- |
| `id`              | `BIGINT (PK)`   | Internal ID de gestión relacional.                                   |
| `order_code`      | `VARCHAR(20)`   | String Autogenerado en Backend (Ej: ORD-182901).                     |
| `user_id`         | `BIGINT (FK)`   | Relación vinculante con la tabla de Clientes Activos.                |
| `status`          | `ENUM`          | `'PENDING'`, `'CONFIRMED'`, `'COMPLETED'`, `'CANCELLED'`.            |
| `total_amount`    | `DECIMAL(10,2)` | El precio absoluto del carrito asumiendo dólares en el instante.     |
| `exchange_rate`   | `DECIMAL(10,4)` | Fotografía del Bolívar al momento. Usado para **Blindaje Contable**. |
| `delivery_method` | `ENUM`          | `'DELIVERY'`, `'PICKUP'`.                                            |
| `receiver_name`   | `VARCHAR(100)`  | Nombre de la persona física a la que se le entrega en la puerta.     |

---

## 🔍 4. Tabla: `order_items` (La Auditoría de Productos Vendidos)

Detalle microscópico. Desglosa los artículos de un solo carrito. **Esta tabla es intocable**.

| Campo                 | Tipo SQL        | Descripción Tecnológica                                                    |
| :-------------------- | :-------------- | :------------------------------------------------------------------------- |
| `id`                  | `BIGINT (PK)`   | Fila representativa única.                                                 |
| `order_id`            | `BIGINT (FK)`   | Vincula esta fila con el expediente de `orders`.                           |
| `product_id`          | `BIGINT (FK)`   | Referencia rápida al producto matriz comprado.                             |
| `quantity`            | `DECIMAL(10,3)` | Cantidad. Permite alta precisión para ventas de medios kilos (Limita a 3). |
| `unit_price_snapshot` | `DECIMAL(10,2)` | **Vital:** El precio de ese producto _EN ESE MOMENTO HISTÓRICO_ de compra. |

---

## ⚙️ 5. Tabla: `store_config` (Panel Global)

Un solo registro (`id = 1`) para administrar propiedades mutables de la interfaz y la logística.

| Campo             | Tipo SQL        | Descripción Tecnológica                                                  |
| :---------------- | :-------------- | :----------------------------------------------------------------------- |
| `whatsapp_number` | `VARCHAR(20)`   | Hilo de comunicación a donde redirecciona la plataforma de React.        |
| `logo_url`        | `TEXT`          | Imagen de alta resolución para la Navbar y la inyección a Tickets jsPDF. |
| `bcv_rate`        | `DECIMAL(10,4)` | Tasación consultada del Banco Central.                                   |
| `bcv_last_update` | `DATETIME`      | Sello de tiempo del último CronJob o Actualización Administradora.       |
| `hero_*`          | `Múltiples`     | Campos de Titulares, Colores HEX, Tamaños Rem de textos.                 |

_Las transacciones contables del ecosistema dependen directamente de `orders` y de `order_items`._
