# 🥩 Plataforma Don Filete: Documentación Oficial

Bienvenido al HUB de documentación técnica y operativa de la **Plataforma Don Filete**, una solución integral de e-commerce y gestión empresarial del rubro cárnico.

Este sistema de grado de producción permite gestionar ventas, inventario, clientes, despachos y contabilidad multimoneda (USD/VES) de manera ininterrumpida, ofreciendo una experiencia moderna, rápida y segura tanto para los administradores del negocio como para sus clientes finales.

## 🚀 Visión General del Sistema

El proyecto consta de tres ejes fundamentales interconectados:

1.  **Tienda Pública (B2C):** Un catálogo interactivo (Single Page Application) donde los usuarios exploran cortes, se registran, gestionan perfiles y realizan pedidos congelando precios oficiales en tiempo real. Culmina con generación de tickets y enrutamiento a WhatsApp.
2.  **Panel Administrativo (ERP Interno):** Un Dashboard para gestionar Puntos de Venta, inventario de productos, roles de empleados, tasas cambiarias del BCV e impresión de recibos térmicos PDF (80mm).
3.  **Motor Backend (API REST):** El servidor Node.js que valida Tokens (JWT), se defiende de inyecciones SQL, procesa cron-jobs de tasas del dólar y asegura que ninguna transacción sea expuesta o manipulada.

---

## 📚 Índice de Documentación (Wiki)

Hemos desglosado toda la información del proyecto en módulos especializados según el rol del lector. Selecciona el manual que mejor se adapte a tus necesidades actuales:

### ⚙️ Para DevOps y Desplegadores

- [📖 Manual de Instalación](./manual_instalacion.md) - Guía exhaustiva paso a paso para levantar la base de datos, configurar variables de entorno (`.env`), y arrancar el servidor en entornos Locales o VPS de Producción.

### 🧑‍💻 Para Ingenieros y Desarrolladores

- [🏗️ Arquitectura del Sistema](./arquitectura_sistema.md) - Explicación detallada del flujo de datos, librerías del proyecto (React 19, Vite, Express) y el ciclo de vida de una transacción blindada de JWT.
- [🗄️ Diccionario de Datos (BD)](./diccionario_datos.md) - Exploración del esquema relacional de MySQL, mapeo de tablas (Users, Orders, Config) y reglas de negocio para auditorías (`unit_price_snapshot`).
- [🔌 Guía de Integración API](./guia_api.md) - Listado maestro de todos los Endpoints RESTful (`GET`, `POST`, `PUT`), rutas protegidas, body requerido y requerimientos de autorización para intercomunicar plataformas.

### 👔 Para Dueños y Personal Operativo

- [🥩 Manual de Usuario Administrativo](./manual_usuario.md) - Guía operativa sobre cómo interactuar con el Dashboard: despachar órdenes, cambiar estado a _Completado_, actualizar el catálogo, leer métricas e imprimir recibos térmicos para los motorizados.

---

© 2026 Plataforma Don Filete. Todos los derechos reservados. Arquitectura moderna orientada a la eficiencia en ventas.
