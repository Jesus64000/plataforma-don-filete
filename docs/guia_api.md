# 🔌 Guía de Integración API (Restful)

Documentación técnica de los endpoints expuestos por el Backend de **Don Filete**. Dirigida a desarrolladores Web, Mobile o QA que requieran consumir o auditar el flujo de datos.

> **URL Base Global:** `http://[DOMINIO_DEL_SERVER]/api`

---

## 🛡️ Autenticación y Autorización (`/api/auth`)

Todos los métodos administrativos y de usuario requieren Tokens JWT en las Cabeceras HTTP: `Authorization: Bearer <tu_token_aqui>`.

### Iniciar Sesión de Operador / Cliente

|  HTTP  | Ruta                    | Descripción                           | Params / Body (JSON)               |   Seguridad    |
| :----: | :---------------------- | :------------------------------------ | :--------------------------------- | :------------: |
| `POST` | `/auth/login`           | Otorga el token JWT vital de sesión.  | `{ email, password }`              |   🟢 Pública   |
| `POST` | `/auth/register`        | Afilia nuevos clientes al ecosistema. | `{ full_name, email, password }`   |   🟢 Pública   |
| `POST` | `/auth/change-password` | Obliga la rotación de credenciales.   | `{ currentPassword, newPassword }` | 🔒 `JWT Valid` |

---

## 👤 Gestión del Recurso Humano (`/api/users`)

| HTTP  | Ruta             | Descripción                                  | Params / Body            |   Seguridad    |
| :---: | :--------------- | :------------------------------------------- | :----------------------- | :------------: |
| `GET` | `/users`         | Enumera la base de clientes y empleados.     | `?search=Jose`           | 🔴 `AdminOnly` |
| `GET` | `/users/profile` | Retorna la ficha técnica del usuario actual. | -                        | 🔒 `JWT Valid` |
| `PUT` | `/users/profile` | Modifica los datos de envío y contacto.      | `{ phone, address, ci }` | 🔒 `JWT Valid` |

---

## 🥩 Inventario Comercial (`/api/products`)

Módulo que alimenta el catálogo virtual del cliente y la vista de stock del administrador.

|  HTTP  | Ruta            | Descripción                                | Params / Body                      |   Seguridad    |
| :----: | :-------------- | :----------------------------------------- | :--------------------------------- | :------------: |
| `GET`  | `/products`     | Lista el escaparate habilitado.            | `?category=pollo`                  |   🟢 Pública   |
| `GET`  | `/products/:id` | Devuelve la ficha individual con foto.     | -                                  |   🟢 Pública   |
| `POST` | `/products`     | Registra cortes, combos o mercancía nueva. | `FormData (name, price, image...)` | 🔴 `AdminOnly` |
| `PUT`  | `/products/:id` | Ajusta costos o medidas (KG / UND).        | `FormData`                         | 🔴 `AdminOnly` |
| `DEL`  | `/products/:id` | Soft-delete (Apaga la visibilidad online). | -                                  | 🔴 `AdminOnly` |

---

## 🏷 Categorías (`/api/categories`)

|  HTTP  | Ruta              | Descripción                            | Params / Body    |   Seguridad    |
| :----: | :---------------- | :------------------------------------- | :--------------- | :------------: |
| `GET`  | `/categories`     | Menú principal de productos.           | -                |   🟢 Pública   |
| `POST` | `/categories`     | Habilita nuevas líneas de venta.       | `{ name, icon }` | 🔴 `AdminOnly` |
| `PUT`  | `/categories/:id` | Edita el nombre del encabezado.        | `{ name, icon }` | 🔴 `AdminOnly` |
| `DEL`  | `/categories/:id` | Elimina categorías sin ventas activas. | -                | 🔴 `AdminOnly` |

---

## 📦 Motor de Logística y Ventas (`/api/orders`)

|  HTTP   | Ruta                | Descripción                                         | Params / Body                      |   Seguridad    |
| :-----: | :------------------ | :-------------------------------------------------- | :--------------------------------- | :------------: |
| `POST`  | `/orders`           | ⚡ Inserta un nuevo pedido (Congela precio BCV).    | `{ items, receiver_info, method }` | 🔒 `JWT Valid` |
|  `GET`  | `/orders`           | Bandeja de entrada de la Carnicería.                | `?status=PENDING&date=hoy`         | 🔴 `AdminOnly` |
|  `GET`  | `/orders/mine`      | Carga el archivo histórico del cliente logueado.    | -                                  | 🔒 `JWT Valid` |
|  `GET`  | `/orders/:id/items` | Obtiene el desglose microscópico (Tíquet).          | -                                  | 🔒 `JWT Valid` |
| `PATCH` | `/orders/:id`       | Muda el ciclo `(PENDING -> CONFIRMED -> COMPLETED)` | `{ status }`                       | 🔴 `AdminOnly` |

---

## ⚙️ Core del Sistema (`/api/config` & `/dashboard`)

Rutas de sincronización y métricas.

|  HTTP  | Ruta               | Descripción                                                 | Params / Body |   Seguridad    |
| :----: | :----------------- | :---------------------------------------------------------- | :------------ | :------------: |
| `GET`  | `/config`          | Extrae la portada visual (Hero), Logos y Tasa Dólar de Hoy. | -             |   🟢 Pública   |
| `POST` | `/config/bcv/sync` | Obliga la consulta HTTP contra `dolarapi.com`.              | -             | 🔴 `AdminOnly` |
| `PUT`  | `/config/bcv`      | Fuerza (Sobreescribe) la tasa oficial manualmente           | `{ bcvRate }` | 🔴 `AdminOnly` |
| `GET`  | `/dashboard/stats` | Aglomera las sumatorias USD para las gráficas.              | -             | 🔴 `AdminOnly` |

_Fin de la documentación de Puertos y Enrutadores._
