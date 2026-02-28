# 🏗 Arquitectura del Sistema: Plataforma Don Filete

Este documento técnico de alto nivel describe los cimientos, la Pila Tecnológica (Stack) y el flujo de datos que da vida a **Plataforma Don Filete**.

Está dirigido a Ingenieros de Software, DevOps y Desarrolladores Full-Stack encargados de mantener o escalar el sistema.

---

## 🗼 1. Pila Tecnológica (PERN/MERN Stack Variation)

El proyecto fue concebido utilizando una arquitectura **Cliente-Servidor (Client-Server)** fuertemente desacoplada, priorizando la reactividad visual en el frontend y la seguridad orientada a transacciones en el backend.

### 🖥️ Frontend (SPA - Single Page Application)

La capa visual está orientada a ofrecer tiempos de carga casi instantáneos sin recarga de página web.

- **Core:** React 19
- **Build Tool & Bundler:** Vite (Sustituto ultrarrápido de Webpack/CRA).
- **Enrutamiento:** React Router DOM v6 (Manejo de Layouts, Wrappers de Rutas Protegidas y Publicas).
- **Estilizado (Diseño Core):** Tailwind CSS v3.4 (Utility-first framework).
- **Gestión de Estado Central:** React Context API (`CurrencyContext`, `AuthContext`, `CartContext`) sustituyendo a Redux para mantener el bundle ligero.
- **Peticiones HTTP:** Axios (con interceptores JWT automáticos).
- **Generación PDF:** `jsPDF` (Renderizado del lado del cliente de tickets en formato canvas 80mm).

### ⚙️ Backend (RESTful API)

La capa de negocios y validación de datos. Todo el cálculo sensible ocurre aquí.

- **Entorno de Ejecución:** Node.js (v18+)
- **Framework Web:** Express.js
- **Patrón Arquitectónico:** Modelo-Vista-Controlador (MVC) adaptado a micro-servicios de rutas puras.
- **Base de Datos Relacional:** MySQL 8
- **Conector DB:** `mysql2/promise` (Consultas SQL crudas y optimizadas pre-compiladas, sin el _overhead_ de un ORM pesado).
- **Automatización (Cron Jobs):** `node-cron` (Para inyecciones de tareas programadas como la lectura síncrona de Tasas de Cambio).

---

## 📂 2. Topología de Directorios

La estructura monorepo se divide lógicamente por entorno de ejecución.

### `[Raíz] /client` (Ecosistema Frontend)

```bash
src/
├── assets/          # Ficheros binarios (fuentes, favicons, logos estáticos)
├── components/      # UI reutilizable encapsulada
│   ├── admin/       # (E.g. Tablas abstractas, Tarjetas de Estadísticas)
│   ├── client/      # (E.g. ProductCard, CartDrawer interactivo)
│   ├── common/      # (E.g. Micro-componentes como Loaders o Botones primarios)
│   └── layout/      # (E.g. Navbar global, Sidebars con persistencia)
├── context/         # Proveedores de Estado de la Aplicación Global
├── hooks/           # Lógica encapsulada (e.g. useCurrency, useAuth)
├── pages/           # Contenedores de vistas que mapean 1:1 con las rutas URL
│   ├── admin/       # Dashboard administrativo y Configuración blindada
│   └── public/      # Catálogo de E-Commerce, Pantalla de Login
├── services/        # Archivo maestro api.js (Instancia de HTTP cliente)
└── utils/           # Math helpers, formateros de cadenas
```

### `[Raíz] /server` (Ecosistema Backend API)

```bash
server/
├── config/          # Instanciación y pools de MySQL (db.js)
├── controllers/     # Lógica pura del negocio (authController, orderController)
├── routes/          # Exposición de Endpoints HTTP (Asociación Ruta -> Controlador)
├── middlewares/     # Interceptores de tráfico (`protect`, `adminOnly`, `upload`)
├── uploads/         # Volumen local para alojamiento de estáticos (Imágenes de producto)
└── index.js         # Entrypoint: Inicializador HTTP, Mount de CORS y CronJobs
```

---

## 🔄 3. Flujo Dinámico de Datos y Red

¿Qué ocurre cuando un cliente hace clic en "Procesar Pedido" con dólares a tasa local?

1. **Interacción y Disparo UI:** El usuario dentro del _Frontend_ acciona el `CheckoutPage`.
2. **Construcción del Payload:** React agrupa el contenido local del `CartContext` y arma una solicitud JSON estructurada.
3. **Envío de Solicitud (HTTP):** Axios emite un `POST /api/orders`. El _Token de Sesión JWT_ viaja inyectado invisiblemente en los **Headers** (`Authorization: Bearer <token>`).
4. **Barrera Middleware:** El servidor recibe la petición. El archivo `authMiddleware.js` detiene el tráfico, intercepta el Header, des-encripta el Token, verifica su vigencia y extrae el `User_ID`. Si todo es lícito, le permite avanzar a la ruta de Pedidos.
5. **Transacción en Controlador Base:** El `orderController` asume el control:
   - Ingresa a la BD, consulta el precio oficial almacenado del Banco (`bcv_rate`) en ese exacto milisegundo.
   - Abre una conexión (Query). Escribe el Registro del Pedido asociándolo al `User_ID` del token extraído (previniendo así manipulación del ID por el lado del cliente y errores de clave foránea).
   - Escribe el historial físico en `order_items` grabando el costo del dólar como foto inmutable (`unit_price_snapshot`).
6. **Respuesta HTTP:** El backend responde con un StatusCode `201 Created` y los datos del ID generado.
7. **Reacción Frontend:** Axios recibe el ID. El `CartContext` se formatea a cero, el carrito estalla en confetti virtual y el frontend ejecuta un redireccionador hacia WhatsApp armando la cadena de texto URL de cobro final.

---

## 🔐 4. Postura de Seguridad Informática

- **Protección de Rutas Híbridas (Stateful & Stateless):** Las comprobaciones de rol (`admin`, `employee`, `user`) se realizan de manera bivalente. El cliente en React ocluye vistas bloqueando UI, pero **ES EL SERVIDOR** el verdadero guardián. Cualquier petición artificial con un Token de bajo rango hacia un endpoint de administrador rebotará con un `403 Forbidden` desde Express.
- **Inyección SQL (SQLi):** Imposibilitada. Toda conexión a la base de datos utiliza Sentencias Preparadas (Prepared Statements `[?]`) vía la librería `mysql2` nativa de la empresa.
- **Almacenamiento de Secretos:** Variables volátiles nunca en el código duro. Siempre referenciadas a archivos `.env` aislados del versionamiento (Git).

_Construido para soportar la carga. Diseñado para no romperse._
