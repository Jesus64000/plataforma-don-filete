# 📖 Manual de Usuario: Panel Administrativo Don Filete

Este manual está diseñado para guiar a los Administradores y Personal Operativo (Empleados) en el uso diario de la plataforma Don Filete, garantizando una gestión fluida de pedidos, inventario y clientes.

---

## 🔐 1. Tipos de Acceso y Roles

El sistema es seguro y distingue a sus usuarios por niveles jerárquicos. Para ingresar al panel de control, debes dirigirte a la pantalla de Login y usar tus credenciales.

- **👑 Administrador (Admin / Owner):** Tiene control absoluto. Puede ver métricas financieras, configurar la tienda, modificar la tasa del dólar, registrar empleados y eliminar productos.
- **🧑‍🍳 Empleado (Employee):** Acceso restringido. Su pantalla se centra únicamente en la "Operación Diaria": despachar pedidos entrantes y visualizar qué productos se están agotando. No ven dinero total ni configuraciones sensibles de la tienda.

> **Tip de Navegación:** Una vez dentro, si usas un celular, presiona el botón de **☰ Menú (Hamburguesa)** en la esquina superior izquierda para abrir el cajón lateral de opciones.

---

## 📊 2. El Dashboard (Tablero de Control)

Es la pantalla de bienvenida y el "Centro de Comando" del negocio.

### KPIs (Indicadores Clave)

En la parte superior verás tarjetas de colores con el resumen del mes:

1. **Ingresos Totales:** Dinero bruto generado (Calculado siempre en base a USD puros para proteger la contabilidad de fluctuaciones cambiarias).
2. **Total Pedidos:** Cantidad de transacciones exitosas.
3. **Clientes Registrados:** Personas que han creado cuenta en tu E-Commerce.

### Tablas Operativas Rápidas

- **Pedidos Recientes:** Observa al instante si acaba de entrar una orden. Puedes interactuar y despacharla desde aquí mismo sin ir a la pestaña de Pedidos.
- **Inventario Crítico:** El sistema te alerta qué productos se están quedando sin stock para que planifiques tus compras a proveedores.

---

## 🥩 3. Gestión de Inventario (Catálogo)

En la sección **Productos**, controlas qué se vende en la página de inicio.

### Crear un Nuevo Producto

1. Haz clic en el botón azul **+ Nuevo Producto**.
2. **Nombre y Descripción:** Sé claro y apetitoso (ej. "Punta Trasera Madurada").
3. **Precio Base ($):** Ingresa el precio siempre en dólares. El sistema y los clientes se encargarán de convertirlo a Bolívares en tiempo real.
4. **Tipo de Venta (Medida):**
   - Selecciona `Kilogramos (KG)` si es carne detallada (El cliente podrá pedir 1.5kg).
   - Selecciona `Unidades (UND)` si es un combo empacado, salsas o carbón.
5. **Imagen:** Sube una foto atractiva. Las imágenes cuadradas (1:1) lucen mejor en la tienda.

### Desactivar o Eliminar

Si no hay carne, no borres el producto porque dañarás el historial de los clientes que lo compraron en el pasado. Usa el interruptor de **Visible / Oculto** (Ojito) para retirarlo temporalmente de la vitrina pública.

---

## 🛵 4. Procesamiento de Pedidos

El corazón del negocio late en la sección **Pedidos**. Aquí entran las compras de la página web.

### Flujo de Trabajo (Estados del Pedido)

Cada vez que entra un pedido, nace como **PENDING (Pendiente)** en color 🟡 amarillo.
Tu trabajo es moverlo por este túnel:

1. **Confirmar Pago (CONFIRMED - 🔵 Azul):** El cliente comprobó por WhatsApp su pago móvil. Lo marcas como confirmado. Empieza a prepararlo.
2. **Entregar (COMPLETED - 🟢 Verde):** El delivery se lo llevó o el cliente lo retiró. ¡Venta cerrada!
3. **Cancelar (CANCELLED - 🔴 Rojo):** Si el pago rebotó o era una orden falsa.

### 🖨️ Impresión de Tickets

Al hacer clic en cualquier pedido, se abre su recibo detallado.

- Selecciona **Imprimir Ticket (80mm)**.
- El sistema generará automáticamente un PDF formato Ticket Térmico con tu Logo, los datos de contacto del cliente, los productos (con su sufijo kg/und exacto) y el monto cobrado.
- Perfecto para engrapar a la bolsa de delivery.

---

## ⚙️ 5. Configuración de la Tienda y Tasa BCV

Como Administrador, la pestaña **Ajustes** es tu control remoto de la plataforma pública.

1. **Gestión de Moneda (BCV):**
   - El sistema se actualiza de manera autómata 2 veces al día.
   - Si crees que hay un desfase, presiona **"Sincronizar API"** para forzar la lectura del Banco Central.
   - Si la API pública de Venezuela falla, abre el candado y usa **"Actualización Manual"** para imponer la tasa tú mismo.
2. **Personalización del Local Frontal:**
   - Sube tu **Logo Principal** (Este logo es el que heredan los tickets impresos).
   - Actualiza tu **Número de WhatsApp**: Toda la página web enrutará las compras automáticamente a este nuevo número.
   - Cambia los textos de Bienvenida y la Foto de Portada (Hero) para anunciar promociones especiales de fin de semana.

---

_Fin del Manual de Operaciones de Don Filete._
