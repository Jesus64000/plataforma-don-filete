# 🥩 Plataforma Don Filete — E-commerce & Gestión Empresarial

[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7.3-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?style=flat-square&logo=node.js&logoColor=white)](https://expressjs.com/)
[![MySQL](https://img.shields.io/badge/DB-MySQL_%2B_Sequelize-4479A1?style=flat-square&logo=mysql&logoColor=white)](https://www.mysql.com/)

> **Arquitectura:** Full-Stack desacoplado (Tienda B2C + ERP Interno en React 19 + API REST Express 5 + MySQL)  
> **Enfoque:** E-commerce del rubro cárnico con contabilidad multimoneda (`USD` / `VES`), tasa BCV automática y tickets térmicos PDF (`80mm`)  
> **Infraestructura:** Vercel Blob, Resend / Nodemailer y `node-cron`

**Plataforma Don Filete** es una solución integral de e-commerce y gestión empresarial para el rubro cárnico. Permite operar ventas, inventario, clientes, despachos y contabilidad multimoneda (**USD/VES**) de forma unificada entre la tienda pública y el panel administrativo interno.

---

## 🌟 Ejes del Sistema

### 🛒 1. Tienda Pública (B2C)
- **Catálogo interactivo (SPA):** exploración de cortes, animaciones (`framer-motion`), registro/inicio de sesión (incluye **Google OAuth**) y gestión de perfil.
- **Pedidos multimoneda en tiempo real:** congelación de precios oficiales al confirmar la compra.
- **Cierre ágil:** generación de tickets PDF (`jspdf`) y enrutamiento directo a WhatsApp.

### 🧾 2. Panel Administrativo (ERP Interno)
- **Punto de Venta e inventario:** gestión de productos, stock, clientes, despachos y roles de empleados.
- **Control cambiario:** gestión de tasas **BCV** y visualización coherente en USD y bolívares (VES).
- **Recibos térmicos PDF (`80mm`):** generación de comprobantes listos para impresión térmica.

### ⚙️ 3. Motor Backend (API REST)
- **Seguridad y sesiones:** autenticación **JWT**, `bcryptjs`, `cookie-parser`, `helmet`, `cors` y validación con Sequelize ORM contra inyecciones SQL.
- **Automatización:** tareas programadas con `node-cron` para actualización de tasas cambiarias.
- **Almacenamiento y notificaciones:** carga de archivos con `multer` / `@vercel/blob` y envío de correos vía `resend` / `nodemailer`.

---

## 🏗️ Arquitectura

```mermaid
flowchart LR
    B2C["Tienda Pública B2C<br/>React 19 + Vite"] --> API["Backend API<br/>Node.js + Express 5"]
    ERP["Panel Admin / ERP<br/>React 19 + Vite"] --> API
    API --> DB[("MySQL<br/>Sequelize ORM")]
    API --> BLOB["Vercel Blob / Multer"]
    API --> MAIL["Resend / Nodemailer"]
    CRON["node-cron<br/>Tasa BCV"] --> DB
```

---

## 🛠️ Stack Tecnológico

### Frontend (`client/`)
- **Framework:** React 19 + Vite 7.
- **Estilos y animaciones:** Tailwind CSS 3, `framer-motion`, `lucide-react`, `react-icons`.
- **Enrutamiento y HTTP:** React Router DOM 7, Axios.
- **Utilidades:** `@react-oauth/google`, `jspdf`, `sweetalert2`, `react-color`.

### Backend (`server/`)
- **Runtime y Framework:** Node.js (CommonJS) + Express 5.
- **Base de Datos y ORM:** MySQL (`mysql2`) + Sequelize 6.
- **Seguridad:** `jsonwebtoken`, `bcryptjs`, `helmet`, `cookie-parser`, `cors`, `google-auth-library`.
- **Servicios y automatización:** `@vercel/blob`, `multer`, `node-cron`, `resend`, `nodemailer`, `jspdf`, `morgan`.

---

## 📁 Estructura del Repositorio

```text
plataforma-don-filete/
├── client/                             # Frontend SPA (Tienda B2C + ERP Admin)
│   └── src/
│       ├── components/                 # Componentes reutilizables
│       ├── context/                    # Estado global (sesión, carrito, tasas)
│       ├── hooks/                      # Hooks personalizados
│       ├── pages/                      # Vistas públicas y administrativas
│       ├── services/                   # Consumo de API REST
│       └── utils/                      # Formateo multimoneda y tickets PDF
├── server/                             # Backend API REST (Express 5 + Sequelize)
│   ├── config/                         # Configuración de BD y servicios
│   ├── controllers/                    # Lógica de negocio por módulo
│   ├── middlewares/                    # JWT, roles y manejo de errores
│   ├── routes/                         # Endpoints REST
│   ├── utils/                          # Helpers compartidos
│   ├── .env.example                    # Plantilla de variables de entorno
│   ├── vercel.json                     # Configuración de despliegue serverless
│   └── index.js                        # Punto de entrada
├── docs/                               # Wiki técnica oficial del sistema
├── don_filete_db.sql                   # Script SQL de base de datos
├── GUIA_DESPLIEGUE.md                  # Guía de despliegue
├── GUIA_EXPLICATIVA_DON_FILETE.md      # Visión funcional y operativa
└── GUIA_MIGRACION_Y_CONFIGURACION.md   # Migración y configuración de entorno
```

---

## 🚀 Guía Rápida de Inicio

### Requisitos previos
- **Node.js >= 18** y **npm**.
- **MySQL** (importar `don_filete_db.sql` o ejecutar `server/import_db.js`).

### 1. Backend
```bash
cd server
npm install
cp .env.example .env   # Completa tus credenciales de MySQL, JWT y servicios
npm run dev            # Desarrollo con nodemon (o npm start)
```

### 2. Frontend
```bash
cd client
npm install
npm run dev
```

---

## 📖 Directorio de Documentación

| Documento | Descripción |
| :--- | :--- |
| [`docs/README.md`](docs/README.md) | Hub oficial de documentación técnica y operativa. |
| [`docs/arquitectura_sistema.md`](docs/arquitectura_sistema.md) | Diseño arquitectónico y comunicación entre capas. |
| [`docs/diccionario_datos.md`](docs/diccionario_datos.md) | Diccionario de tablas, campos y relaciones. |
| [`docs/guia_api.md`](docs/guia_api.md) | Referencia de endpoints de la API REST. |
| [`docs/guia_google_login.md`](docs/guia_google_login.md) | Configuración de inicio de sesión con Google OAuth. |
| [`docs/manual_instalacion.md`](docs/manual_instalacion.md) | Manual paso a paso de instalación. |
| [`docs/manual_usuario.md`](docs/manual_usuario.md) | Guía de uso del panel y la tienda. |
| [`GUIA_DESPLIEGUE.md`](GUIA_DESPLIEGUE.md) | Despliegue en producción. |
| [`GUIA_EXPLICATIVA_DON_FILETE.md`](GUIA_EXPLICATIVA_DON_FILETE.md) | Explicación funcional del negocio. |
| [`GUIA_MIGRACION_Y_CONFIGURACION.md`](GUIA_MIGRACION_Y_CONFIGURACION.md) | Migración de datos y entorno. |

---

<p align="center">
  <b>Jesus Paz</b> · <a href="https://github.com/Jesus64000">GitHub</a> · <a href="https://www.linkedin.com/in/jesus-paz-32b69b204/">LinkedIn</a>
</p>
