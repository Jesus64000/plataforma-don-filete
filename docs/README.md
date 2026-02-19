# 🥩 Plataforma Don Filete

Bienvenido a la documentación oficial de la **Plataforma Don Filete**, una solución integral de comercio electrónico diseñada para la carnicería Don Filete. Este sistema permite gestionar ventas, inventario, clientes y pedidos de manera eficiente, ofreciendo una experiencia moderna tanto para los administradores como para los clientes finales.

## 🚀 Visión General

El proyecto consta de dos partes principales:
1.  **Tienda Pública (Cliente):** Un catálogo interactivo donde los usuarios pueden explorar productos, registrarse, gestionar su perfil y realizar pedidos con generación automática de comprobantes y enlace directo a WhatsApp.
2.  **Panel Administrativo:** Un dashboard completo para gestionar productos, categorías, pedidos, usuarios y configuraciones globales del sistema.

## ✨ Características Principales

### 🛒 Para Clientes
*   **Catálogo Interactivo:** Búsqueda y filtrado de productos por categorías.
*   **Carrito de Compras:** Gestión dinámica de productos antes de la compra.
*   **Checkout Simplificado:** Proceso de pago optimizado con opciones de Delivery o Retiro.
*   **Perfil de Usuario:** Historial de pedidos ("Mis Pedidos"), edición de datos personales y seguimiento de estado.
*   **Integración WhatsApp:** Generación de mensajes pre-llenados para finalizar la compra.
*   **Comprobantes PDF:** Descarga automática de tickets de pedido.

### 🛠 Para Administradores y Empleados
*   **Dashboard:** Métricas clave en tiempo real y accesos rápidos.
*   **Gestión de Inventario:** CRUD completo de productos y categorías.
*   **Gestión de Pedidos:** Flujo de cambio de estados (Pendiente -> Confirmado -> Entregado).
*   **Roles Diferenciados:** Acceso completo para Dueños/Admins y acceso operativo restringido para Empleados (sin configuración sensible).
*   **Panel Responsivo:** Interfaz adaptable a móviles para gestión en movimiento (con menú lateral deslizable).
*   **Configuración Global:** Ajuste de textos y contacto (Solo Admins).

## 📦 Tecnologías Utilizadas

### Frontend (Cliente)
*   **Framework:** React 19 (Vite)
*   **Estilos:** Tailwind CSS 3.4
*   **Iconos:** React Icons (FontAwesome, GameIcons, Lucide)
*   **Utilidades:** Axios, React Router Dom, JSPDF, Framer Motion.

### Backend (Servidor)
*   **Runtime:** Node.js
*   **Framework:** Express.js
*   **Base de Datos:** MySQL (con Sequelize/mysql2)
*   **Seguridad:** JWT (JSON Web Tokens), Bcrypt, Helmet, CORS.
*   **Manejo de Archivos:** Multer.

## 📚 Documentación Adicional

Para más detalles técnicos, consulta los siguientes documentos en esta carpeta:

*   [📥 Guía de Instalación](./INSTALACION.md) - Pasos para desplegar el proyecto localmente.
*   [🏗 Arquitectura del Proyecto](./ARQUITECTURA.md) - Estructura de carpetas y flujo de datos.
*   [🗄 Modelo de Datos](./MODELO_DATOS.md) - Esquema de la base de datos MySQL.
*   [🔌 Endpoints de la API](./API_ENDPOINTS.md) - Documentación de las rutas del backend.
*   [🔐 Autenticación](./AUTENTICACION.md) - Explicación del sistema de login y roles.

---
© 2026 Plataforma Don Filete. Todos los derechos reservados.
