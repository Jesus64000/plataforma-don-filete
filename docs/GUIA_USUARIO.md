# 📖 Guía de Uso del Panel Administrativo

Esta breve guía explica las funcionalidades clave disponibles para el administrador del sistema.

## 1. Acceso al Panel
Para ingresar, inicia sesión con una cuenta que tenga rol de **Administrador**.
Una vez logueado, verás un botón o enlace en la barra de navegación para acceder al **Dashboard**.

## 2. Dashboard (Tablero Principal)
Aquí encontrarás un resumen rápido del estado del negocio:
*   **Ventas Totales:** Suma del dinero ingresado.
*   **Pedidos Totales:** Conteo de transacciones.
*   **Clientes:** Cantidad de usuarios registrados.
*   **Gráficos:** Visualización de ventas recientes o productos más vendidos (según implementación).

## 3. Gestión de Productos
Desde la sección **Productos**:
*   **Crear:** Pulsa el botón "Nuevo Producto", llena el formulario (nombre, precio, stock, imagen) y guarda.
*   **Editar:** Haz clic en el ícono de lápiz en cualquier producto de la lista.
*   **Eliminar:** El ícono de basura "elimina" el producto (lo oculta del catálogo público, no borra datos históricos).
*   **Paginación:** Si tienes muchos productos, usa los controles inferiores para navegar entre páginas.

## 4. Gestión de Pedidos
Desde la sección **Pedidos**:
*   **Filtrar:** Usa los selectores superiores para ver solo pedidos "Pendientes" o de una fecha específica.
*   **Ver Detalle:** Haz clic en cualquier fila para ver el desglose (productos comprados, dirección, datos del cliente).
*   **Cambiar Estado:** Es vital para el flujo de trabajo.
    *   Pasa de `PENDING` a `CONFIRMED` cuando verifiques el pago.
    *   Pasa a `COMPLETED` cuando el delivery haya entregado el pedido.
*   **Imprimir Ticket:** Dentro del detalle, usa el botón "Imprimir Ticket" para generar un PDF formato térmico (80mm).

## 5. Configuración General
Desde la sección **Configuración (Settings)**:
*   Puedes cambiar el número de **WhatsApp** del sistema. Esto actualizará inmediatamente todos los botones de contacto en la web.
*   Puedes personalizar colores y textos del banner principal (Hero) para promociones o anuncios.

---
**Nota:** Cualquier cambio en productos o configuraciones se refleja inmediatamente en la tienda para todos los clientes.
