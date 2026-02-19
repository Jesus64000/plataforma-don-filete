# 🏗 Arquitectura del Proyecto

Este documento describe la estructura técnica y el flujo de datos de la **Plataforma Don Filete**.

## 🗼 Pila Tecnológica (PERN/MERN Stack Variation)

El proyecto sigue una arquitectura **Cliente-Servidor (Client-Server)** desacoplada.

### Frontend (SPA - Single Page Application)
*   **Librería Principal:** React 19
*   **Build Tool:** Vite (para desarrollo rápido y compilación optimizada)
*   **Routing:** React Router DOM (Manejo de rutas protegidas y públicas)
*   **Estilizado:** Tailwind CSS (Utility-first CSS framework)
*   **Estado:** React Hooks (`useState`, `useEffect`, `useContext`) + Custom Hooks (`usePagination`, `useAuth`).
*   **Comunicación:** Axios para peticiones HTTP al backend.

### Backend (REST API)
*   **Servidor:** Node.js con Express
*   **Arquitectura:** MVC (Modelo-Vista-Controlador), aunque adaptado a API (Controladores y Rutas).
*   **Base de Datos:** MySQL (Relacional).
*   **ORM/Query Builder:** Uso híbrido (Sequelize o mysql2 directo para consultas optimizadas).

---

## 📂 Estructura de Directorios

### `/client` (Frontend)
```
src/
├── assets/          # Imágenes estáticas, logos, fuentes
├── components/      # Componentes UI reutilizables
│   ├── admin/       # Componentes específicos del panel (Tablas, Formularios)
│   ├── client/      # Componentes de la tienda (ProductCard, CartDrawer)
│   ├── common/      # Botones, Inputs genéricos
│   └── layout/      # Elementos estructurales (Navbar, Sidebar)
├── context/         # Estado global (CartContext, AuthContext)
├── hooks/           # Lógica reutilizable (usePagination)
├── pages/           # Vistas principales
│   ├── admin/       # Panel Administrativo (AdminLayout, Dashboard, Productos)
│   └── public/      # Tienda Pública (Catálogo, Checkout, Login)
├── services/        # Configuración de Axios (api.js)
└── utils/           # Ayudantes (pdfGenerator.js)
```

### Estilizado y Responsividad
*   **Tailwind CSS:** Se utiliza para todo el estilizado.
*   **Mobile First:** El diseño del panel administrativo (`AdminLayout`) utiliza clases utilitarias (`md:hidden`, `md:flex`) para adaptar la navegación (Sidebar vs Drawer) a dispositivos móviles.

### `/server` (Backend)
```
src/ (implícito en raíz)
├── config/          # Configuración de DB y variables de entorno
├── controllers/     # Lógica de negocio (qué hacer cuando llega una petición)
├── routes/          # Definición de endpoints (URLs de la API)
├── uploads/         # Almacenamiento local de imágenes subidas
├── middlewares/     # Funciones intermedias (Auth, Uploads, Validaciones)
└── index.js         # Entrada principal de la aplicación
```

---

## 🔄 Flujo de Datos

1.  **Interacción:** El usuario interactúa con la UI (ej. agrega un producto al carrito).
2.  **Estado Local:** React actualiza el estado local o el Contexto (CartContext).
3.  **Petición API:** Si se requiere persistencia (ej. crear pedido), Axios envía un request al servidor (ej. `POST /api/orders`).
4.  **Middleware:** Express recibe la petición, verifica el JWT (si es ruta protegida) y pasa al controlador.
5.  **Controlador:** Procesa la lógica, consulta a MySQL.
6.  **Respuesta:** El servidor devuelve un JSON con los datos o confirmación.
7.  **Actualización UI:** El frontend recibe la respuesta y actualiza la vista.

## 🔐 Seguridad y Autenticación

*   **JWT (JSON Web Token):** Utilizado para mantener la sesión del usuario segura.
*   **Middleware de Auth:** Protege las rutas `/admin` y `/profile` verificando la validez del token y el rol del usuario (ADMIN vs CUSTOMER).
*   **Hash de Contraseñas:** Se utiliza `bcryptjs` para encriptar contraseñas antes de guardarlas en la base de datos.
