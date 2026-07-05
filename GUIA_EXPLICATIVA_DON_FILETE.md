# 🥩 Guía Suprema de Don Filete: Glosario de 40 Términos, Explicación de Código y Flujos

Esta guía es el manual definitivo para explicar la plataforma **Don Filete** (Catálogo de cortes de carne y administración de pedidos en Cabimas, Venezuela). Está estructurada con definiciones rigurosas, analogías de la vida real, desglose detallado de código React/Node y análisis de impacto.

---

## 🗺️ Módulo 1: Glosario de 40 Términos Técnicos

Para defender este proyecto ante un jurado o cliente, se debe dominar la terminología de punta a punta. Cada término incluye su **definición técnica**, una **analogía de la vida real** y su **caso de uso práctico en Don Filete**.

---

### ⚛️ Submódulo A: Conceptos de React y Frontend (1-18)

#### 1. React
*   **Definición Técnica:** Librería de JavaScript de código abierto para construir interfaces de usuario basadas en componentes. Se enfoca en la capa de la vista y utiliza una renderización eficiente basada en un DOM virtual.
*   **Analogía Práctica:** Un set de bloques LEGO. En lugar de moldear un juguete entero de una sola pieza de plástico, ensamblas la figura uniendo bloques reutilizables.
*   **En Don Filete:** Es el motor del cliente (carpeta `/client`) que hace que la interfaz sea rápida, interactiva y reactiva.

#### 2. Componente (Component)
*   **Definición Técnica:** Bloque de construcción modular y reutilizable de la UI en React. Puede contener su propia estructura (HTML), estilos (CSS) y lógica (JS).
*   **Analogía Práctica:** Un interruptor de luz de pared. Puedes comprar 10 del mismo modelo e instalarlos en habitaciones distintas; todos funcionan igual pero operan luces diferentes.
*   **En Don Filete:** El componente `ProductCard` representa una tarjeta de producto. Se reutiliza para renderizar el lomito, el pollo o el chorizo en una rejilla.

#### 3. JSX
*   **Definición Técnica:** Extensión de sintaxis para JavaScript que permite escribir estructuras similares a HTML directamente dentro del código JS en React.
*   **Analogía Práctica:** Un plano híbrido donde el arquitecto escribe las dimensiones de la pared (HTML) y las notas de instalación del cableado eléctrico (JavaScript) en el mismo papel.
*   **En Don Filete:** Las funciones en los archivos `.jsx` retornan código JSX como `return (<div className="card">...</div>)`.

#### 4. Props (Propiedades)
*   **Definición Técnica:** Argumentos o datos de entrada que se pasan de un componente padre a un componente hijo para personalizar su comportamiento o apariencia. Son de solo lectura.
*   **Analogía Práctica:** Una carta que le envías a un amigo por correo. Tu amigo lee el contenido de la carta pero no puede cambiar las palabras escritas por ti.
*   **En Don Filete:** Al renderizar `<ProductCard product={item} />`, le pasamos el objeto del producto como una *prop* al componente hijo.

#### 5. State (Estado)
*   **Definición Técnica:** Un objeto de memoria local reservado por React para almacenar datos dinámicos que pertenecen a un componente y que pueden cambiar con el tiempo. Cuando el estado cambia, el componente se vuelve a dibujar (re-renderiza).
*   **Analogía Práctica:** La pizarra de anotaciones de un partido de béisbol. Cambia cada vez que un equipo anota una carrera y todos los espectadores ven la actualización al instante.
*   **En Don Filete:** En el catálogo, la lista de productos filtrados o el carrito de compras son estados dinámicos.

#### 6. hook `useState`
*   **Definición Técnica:** Hook básico de React que permite añadir estado local a componentes funcionales. Retorna un array con dos elementos: el valor del estado actual y una función para actualizarlo.
*   **Analogía Práctica:** Una caja fuerte (el estado) que viene con una llave de combinación especial (la función modificadora) para meter o sacar cosas.
*   **En Don Filete:** `const [isModalOpen, setIsModalOpen] = useState(false);` controla si el formulario para añadir empleados está visible o cerrado.

#### 7. hook `useEffect`
*   **Definición Técnica:** Hook de React que permite ejecutar "efectos secundarios" en componentes funcionales, como consultar una API, establecer temporizadores o suscribirse a eventos globales, controlando cuándo ejecutarse mediante un array de dependencias.
*   **Analogía Práctica:** Un cartero que tiene la orden de entregar el periódico todas las mañanas cuando sale el sol (montaje), pero solo si el nombre en el buzón cambia (dependencia).
*   **En Don Filete:** Al cargar la página de catálogo, `useEffect` corre una única vez al inicio para llamar a la API del backend y cargar la lista de carnes disponibles.

#### 8. Context API (React Context)
*   **Definición Técnica:** Sistema global de paso de datos que permite compartir estados y funciones entre componentes sin tener que pasar propiedades manualmente a través de múltiples niveles intermedios (prop drilling).
*   **Analogía Práctica:** Una torre de radio local que transmite música al aire. Cualquier casa del vecindario con una antena sintonizada (un receptor) puede escuchar la música sin necesidad de tirar un cable físico desde la torre hasta su sala.
*   **En Don Filete:** `CartContext` comparte el estado de los productos seleccionados y la función para añadir al carrito con cualquier botón de la web.

#### 9. Provider (Proveedor de Contexto)
*   **Definición Técnica:** Componente especial de React provisto por un Contexto que envuelve a un grupo de componentes hijos para suministrarles el estado global definido en su propiedad `value`.
*   **Analogía Práctica:** El enchufe múltiple central (regleta) que alimenta de corriente a la sala. Si un electrodoméstico está conectado dentro de ese espacio, tiene acceso a la electricidad.
*   **En Don Filete:** `ConfigProvider` en el archivo `App.jsx` envuelve todo el sistema para proveer las configuraciones de la tienda (branding, logos, etc.) a todos los componentes de la interfaz.

#### 10. hook `useContext`
*   **Definición Técnica:** Hook de React que recibe un objeto de contexto y retorna el valor actual provisto por el proveedor de contexto correspondiente.
*   **Analogía Práctica:** Sintonizar el dial de la radio de tu carro en el 99.5 FM para escuchar la señal de la emisora central.
*   **En Don Filete:** `const { config } = useContext(ConfigContext);` extrae los datos de identidad visual en cualquier página pública.

#### 11. Custom Hook (Hook Personalizado)
*   **Definición Técnica:** Función de JavaScript cuyo nombre empieza con `use` y que puede invocar a otros hooks de React. Sirve para extraer y reutilizar lógica de estado entre distintos componentes.
*   **Analogía Práctica:** Un control remoto universal programado por ti para encender simultáneamente la TV, el aire acondicionado y el equipo de sonido con un solo botón.
*   **En Don Filete:** `useCurrency()` es un hook que resume el acceso al valor cambiario del dólar y su formateador de bolívares.

#### 12. Renderizado Condicional (`{condición && JSX}`)
*   **Definición Técnica:** Técnica de React basada en cortocircuito lógico para renderizar elementos en la pantalla únicamente si una condición booleana específica es verdadera (`true`).
*   **Analogía Práctica:** Un letrero de "Abierto" en la puerta de la carnicería que solo se enciende si el interruptor principal de energía está encendido y es horario de trabajo.
*   **En Don Filete:** `{isModalOpen && (<Modal />)}` dibuja el modal flotante en la pantalla solo cuando `isModalOpen` es verdadero.

#### 13. SPA (Single Page Application)
*   **Definición Técnica:** Aplicación web que carga una sola página HTML inicial y actualiza de manera dinámica el contenido de la pantalla a medida que el usuario interactúa, sin recargar el navegador por completo.
*   **Analogía Práctica:** Un libro interactivo digital donde tocas una pestaña y el texto cambia instantáneamente en la pantalla en lugar de tener que pasar físicamente a otra página de papel.
*   **En Don Filete:** Al hacer clic en "Iniciar Sesión" la transición es instantánea, sin parpadeos de carga de página.

#### 14. React Router DOM
*   **Definición Técnica:** Librería de enrutamiento para aplicaciones React en la web. Permite declarar URLs virtuales y renderizar componentes específicos según la ruta del navegador.
*   **Analogía Práctica:** El mapa de desvíos de una autopista. Si tu carro toma la salida "Administrador", la autopista te lleva directo a las oficinas; si vas recto, sigues en la zona comercial del catálogo.
*   **En Don Filete:** Define que la ruta `/admin/products` renderice el catálogo interno protegido para gerencia.

#### 15. Virtual DOM
*   **Definición Técnica:** Representación ligera en memoria del DOM real del navegador. React lo usa para calcular la diferencia mínima tras un cambio de estado (*reconciliation*) y aplicar solo esos cambios específicos en el DOM físico.
*   **Analogía Práctica:** Un borrador de dibujo en lápiz. El artista hace los cambios en el borrador rápidamente y solo calca en tinta la línea final corregida sobre el lienzo real.
*   **En Don Filete:** Hace que el contador de compras sume un artículo al instante sin ralentizar el catálogo.

#### 16. LocalStorage
*   **Definición Técnica:** Objeto de almacenamiento web que permite guardar datos en formato de clave-valor directamente en el navegador del usuario de forma persistente, sin fecha de expiración.
*   **Analogía Práctica:** Un casillero personal con llave en la recepción del supermercado. Puedes irte a casa a dormir y al volver al día siguiente tu bolso seguirá en el casillero.
*   **En Don Filete:** Almacena el JWT del usuario (`don_filete_token`) para que la sesión no se cierre al apagar la computadora.

#### 17. Axios
*   **Definición Técnica:** Cliente HTTP basado en promesas para JavaScript, utilizado para enviar solicitudes (GET, POST, etc.) al servidor de forma sencilla y procesar respuestas JSON de manera automática.
*   **Analogía Práctica:** Un mensajero profesional contratado por la oficina. Le das un paquete, le dices la dirección y él se encarga de lidiar con los recibos de entrega y entregarte la respuesta del cliente.
*   **En Don Filete:** Se usa para hacer peticiones desde el frontend en React hacia el servidor Express (ej: `api.post('/orders', data)`).

#### 18. Axios Interceptor
*   **Definición Técnica:** Filtro integrado en Axios que permite interceptar peticiones o respuestas antes de que sean procesadas por los métodos `.then()` o `.catch()`.
*   **Analogía Práctica:** El guardaespaldas que revisa la maleta del mensajero antes de que salga a la calle y le introduce una identificación especial del gobierno en el bolsillo superior.
*   **En Don Filete:** Se usa en `client/src/services/api.js` para inyectar automáticamente el JWT en la cabecera `Authorization` de todas las peticiones.

---

### ⚙️ Submódulo B: Conceptos de Backend y Node.js (19-32)

#### 19. Node.js
*   **Definición Técnica:** Entorno de ejecución para JavaScript fuera del navegador, construido sobre el motor V8 de Google Chrome, que permite escribir aplicaciones de servidor del lado del backend.
*   **Analogía Práctica:** Sacar el motor de un carro deportivo de carreras (el navegador) e instalarlo en un generador eléctrico para alimentar de luz a todo un edificio de oficinas (el servidor).
*   **En Don Filete:** Es la base sobre la cual corre toda la API en `/server`.

#### 20. Express.js
*   **Definición Técnica:** Framework web minimalista y flexible para Node.js que proporciona un conjunto robusto de características para desarrollar aplicaciones web y APIs móviles de manera rápida.
*   **Analogía Práctica:** Un organizador de eventos. Te da las mesas, las entradas y los guardias; tú solo decides qué invitados (rutas) van en cada mesa.
*   **En Don Filete:** Define cómo se gestionan y responden las rutas de red en el archivo principal `server/index.js`.

#### 21. API REST
*   **Definición Técnica:** Interfaz de Programación de Aplicaciones que sigue los principios arquitectónicos REST. Permite la comunicación estándar entre frontend y backend intercambiando payloads en JSON a través de HTTP.
*   **Analogía Práctica:** El código de señas estándar de un aeropuerto. No importa el idioma del piloto o del controlador aéreo, las luces de la pista significan exactamente lo mismo para ambos.
*   **En Don Filete:** Permite que tu frontend de React y el servidor se entiendan usando datos puros en JSON.

#### 22. Endpoint / Ruta (Route)
*   **Definición Técnica:** Dirección URL de red expuesta por la API a la cual el cliente dirige sus peticiones HTTP (ej. `http://localhost:3001/api/products`).
*   **Analogía Práctica:** La dirección física de una oficina postal. Si quieres enviar un paquete a facturación, lo diriges al buzón con el cartel "Facturación".
*   **En Don Filete:** La ruta `/api/products` devuelve la lista de carnes en formato JSON.

#### 23. Métodos HTTP (GET, POST, PUT, DELETE)
*   **Definición Técnica:** Verbos estándar de red que especifican la acción semántica que se desea realizar sobre un recurso de la API.
*   **Analogía Práctica:** Las acciones en una oficina: `GET` es ir a leer una carpeta; `POST` es crear un documento nuevo; `PUT` es modificar una hoja existente; `DELETE` es botar un papel a la trituradora.
*   **En Don Filete:** `GET /api/products` (para leer), `POST /api/products` (para crear nuevos cortes de carne como administrador).

#### 24. Códigos de Estado HTTP (Status Codes)
*   **Definición Técnica:** Números de tres dígitos devueltos por el servidor Express que informan el resultado de una petición (200=Éxito, 201=Creado, 400=Error del Cliente, 401=No Autorizado, 403=Prohibido, 500=Error del Servidor).
*   **Analogía Práctica:** Las señales con las manos que hace un réferi en un partido. Si hace una seña sabe de inmediato si la jugada fue válida (200), si hubo penalización (400) o si se suspende el partido (500).
*   **En Don Filete:** Retorna `201` al insertar una orden exitosamente y `403` si un cliente intenta entrar al panel de administración.

#### 25. Middleware (Backend)
*   **Definición Técnica:** Función en Express con acceso a los objetos de petición (`req`), respuesta (`res`) y a la función `next()` para procesar y modificar solicitudes antes de llegar al controlador final.
*   **Analogía Práctica:** El control de metales en la entrada de un aeropuerto. Si pasas el control de seguridad, te permiten abordar el avión.
*   **En Don Filete:** El middleware `protect` valida la firma del JWT y rechaza la compra de inmediato si el token es falso o ha expirado.

#### 26. JSON
*   **Definición Técnica:** Formato ligero de intercambio de datos basado en texto estructurado como pares de clave-valor, fácil de leer para humanos y fácil de parsear para computadoras.
*   **Analogía Práctica:** Un formulario oficial de impuestos impreso. Tiene casillas fijas como "Nombre: [ ]" y "Edad: [ ]" que cualquier empleado de la oficina sabe rellenar y leer.
*   **En Don Filete:** La API y React intercambian datos estructurados como `{"name": "Lomito", "price": 8.50}`.

#### 27. JWT (JSON Web Token)
*   **Definición Técnica:** Token digital encriptado en tres partes (Header, Payload, Signature) firmado por el servidor para verificar la identidad del usuario en cada petición web.
*   **Analogía Práctica:** Un pasaporte visado con sellos holográficos oficiales. El oficial de fronteras solo lo mira y sabe que fue emitido por un gobierno válido sin tener que llamar por teléfono a la cancillería de origen.
*   **En Don Filete:** Asegura la sesión de los administradores y clientes de forma segura.

#### 28. Bcrypt (Hashing)
*   **Definición Técnica:** Algoritmo matemático unidireccional diseñado para encriptar contraseñas de manera segura agregando un valor aleatorio ("sal" o *salt*) para evitar ataques de fuerza bruta.
*   **Analogía Práctica:** Meter un papel con un mensaje secreto en una licuadora junto a frutas. Obtienes una papilla; es imposible reconstruir la hoja de papel a partir de la papilla, pero si repites la receta exacta con los mismos ingredientes, la papilla se verá exactamente igual.
*   **En Don Filete:** Protege las contraseñas en la tabla de usuarios de MySQL. El administrador de la base de datos nunca puede ver las claves reales de los usuarios.

#### 29. Variables de Entorno (`.env`)
*   **Definición Técnica:** Variables de configuración externas al código fuente del programa que se cargan en memoria durante el tiempo de ejecución (ej. contraseñas de bases de datos, claves de APIs).
*   **Analogía Práctica:** El manual de instrucciones de arranque de un generador. Si vas a usar el generador en Venezuela configuras el interruptor en 110V; si viajas a Europa lo configuras en 220V sin tener que rediseñar el motor interno.
*   **En Don Filete:** Evita exponer las credenciales sensibles de la base de datos MySQL en GitHub.

#### 30. Multer
*   **Definición Técnica:** Middleware de Node.js utilizado para gestionar peticiones HTTP de tipo `multipart/form-data`, diseñado principalmente para la subida de archivos físicos al servidor.
*   **Analogía Práctica:** El archivador físico de recepción que toma los sobres manila con fotos de productos, los etiqueta con una fecha única y los archiva en el archivador central.
*   **En Don Filete:** Procesa las imágenes de la carne cargadas por el administrador y las guarda en la carpeta `/uploads` del backend.

#### 31. Express Static Serving
*   **Definición Técnica:** Middleware nativo de Express para servir archivos de manera estática (como imágenes, archivos PDF u hojas de estilo) desde una carpeta del disco directamente al navegador.
*   **Analogía Práctica:** La vitrina de exhibición externa de la tienda. Cualquiera que pase por la calle puede ver las carnes exhibidas sin tener que pedir permiso para entrar a las oficinas administrativas.
*   **En Don Filete:** Hace que las imágenes de `/uploads` sean visibles en internet en la ruta `http://localhost:3001/uploads/imagen.jpg`.

#### 32. Cron Jobs (node-cron)
*   **Definición Técnica:** Programador de tareas que ejecuta funciones automáticas basadas en un patrón de tiempo expresado en una sintaxis de 5 columnas.
*   **Analogía Práctica:** El sistema de riego de una granja que se enciende solo todas las noches a las 11:00 PM sin necesidad de que el granjero accione la palanca manual.
*   **En Don Filete:** Ejecuta la sincronización de la tasa cambiaria del dólar del BCV dos veces al día.

---

### 🗄️ Submódulo C: Conceptos de Base de Datos y SQL (33-40)

#### 33. MySQL
*   **Definición Técnica:** Sistema de Gestión de Bases de Datos Relacionales (RDBMS) basado en SQL, multihilo y multiusuario, utilizado para almacenar datos de forma segura en tablas indexadas.
*   **Analogía Práctica:** Una hoja de cálculo gigante de Excel compartida por toda la oficina, donde cada pestaña está vinculada con fórmulas estrictas a las demás pestañas.
*   **En Don Filete:** Almacena los productos, pedidos, usuarios y la configuración de la tienda.

#### 34. Tablas y Filas (Tables & Rows)
*   **Definición Técnica:** La tabla es el contenedor estructurado de datos. Las filas (registros) representan instancias individuales de datos almacenados en esa tabla.
*   **Analogía Práctica:** La tabla es el archivador de empleados. Cada fila es la carpeta física individual de un empleado en particular.
*   **En Don Filete:** La tabla `products` guarda la lista de cortes de carne. Cada fila es un producto (ej. Lomito de Res, $8.50).

#### 35. Clave Primaria y Clave Foránea (Primary Key / Foreign Key)
*   **Definición Técnica:**
    *   **Primary Key (PK):** Campo único que identifica sin errores a una fila de una tabla (ej. `id_usuario`).
    *   **Foreign Key (FK):** Campo en una tabla secundaria que hace referencia a la Primary Key de una tabla principal para establecer un vínculo de datos.
*   **Analogía Práctica:** El **número de cédula de identidad** es tu PK (único para ti). El **número de cédula del padre** escrito en tu partida de nacimiento es una FK que vincula tu registro con el de tu progenitor.
*   **En Don Filete:** La columna `user_id` de la tabla `orders` es una FK que apunta al `id` del usuario en la tabla `users`.

#### 36. Prepared Statements (Sentencias Preparadas)
*   **Definición Técnica:** Característica utilizada para ejecutar consultas SQL de forma segura parametrizando los valores del usuario mediante comodines (`?`). Separa el código de la consulta de los datos de entrada, bloqueando inyecciones SQL.
*   **Analogía Práctica:** Un formulario de solicitud pre-impreso donde solo puedes escribir tu nombre en las casillas vacías. Si intentas escribir una instrucción como "Bórrese el edificio de oficinas" en el campo del nombre, el sistema simplemente lo tomará como un nombre muy largo y no ejecutará la orden de demolición.
*   **En Don Filete:** Evita que hackers modifiquen la base de datos inyectando sentencias maliciosas en las barras de búsqueda.

#### 37. Transacción SQL (Transaction)
*   **Definición Técnica:** Grupo de operaciones SQL ejecutadas como una sola unidad atómica de trabajo. Garantiza que o se guardan todos los cambios o no se guarda ninguno, manteniendo la base de datos libre de inconsistencias.
*   **Analogía Práctica:** Firmar un contrato de compraventa de una casa. El contrato se firma ante notario y la entrega de la casa y el dinero ocurren al mismo tiempo. No puedes quedarte con la casa sin pagar, ni pagar sin recibir la casa.
*   **En Don Filete:** Procesa de forma segura la inserción de la orden en `orders` y los detalles en `order_items` de forma atómica.

#### 38. Commit y Rollback
*   **Definición Técnica:**
    *   **Commit:** Guarda los cambios de una transacción de forma permanente en la base de datos.
    *   **Rollback:** Revierte todos los cambios realizados durante la transacción actual, volviendo la base de datos al estado exacto anterior a su inicio (Ctrl+Z).
*   **Analogía Práctica:** En un procesador de textos: **Commit** es pulsar "Guardar archivo" en el disco. **Rollback** es pulsar "Deshacer cambios" o cerrar el programa sin guardar cuando cometes un error grave.
*   **En Don Filete:** Si falla la carga del producto número 3 en una compra de 5 artículos, el servidor ejecuta un `rollback` automático y cancela la orden entera en la base de datos para no cobrarle al cliente un carrito incompleto.

#### 39. Connection Pool (Pool de Conexiones)
*   **Definición Técnica:** Mecanismo que mantiene un caché de conexiones de bases de datos listas para ser reutilizadas en consultas del servidor, reduciendo el retardo en la red.
*   **Analogía Práctica:** Un banco con 5 cajeros humanos disponibles en taquilla listos para atenderte inmediatamente al llegar en lugar de tener que contratar un cajero nuevo para cada cliente que entra a la sucursal.
*   **En Don Filete:** `mysql2/promise` gestiona el pool para atender solicitudes de múltiples usuarios al mismo tiempo sin colapsar MySQL.

#### 40. Soft Delete (Borrado Lógico)
*   **Definición Técnica:** Técnica donde se oculta un registro actualizando un campo de estado (ej: `is_deleted = 1`) en lugar de removerlo de forma física mediante una instrucción `DELETE`.
*   **Analogía Práctica:** Archivar un documento viejo en la gaveta de "Cosas Históricas" en el sótano de la empresa en lugar de meter la carpeta en la trituradora de papel.
*   **En Don Filete:** El administrador puede "eliminar" un corte de carne. El producto desaparece del catálogo del cliente, pero su historial de ventas pasadas sigue intacto en las estadísticas gerenciales.

---

## 📂 Módulo 2: Mapa de Archivos Clave del Proyecto (16 Archivos)

Aquí tienes la lista completa de los **16 archivos más importantes** del frontend y del backend de Don Filete, con explicaciones detalladas de su propósito y funcionamiento técnico:

### ⚙️ Backend (Servidor API)

1.  **[server/index.js](file:///f:/Nazariego/plataforma-don-filete/server/index.js)**
    *   **Propósito:** Es el cerebro inicial del servidor. Aquí se configuran los middlewares principales (CORS, Express JSON parser, y el registro de llamadas con Morgan). Define las rutas base de la API (ej: `/api/auth`, `/api/products`) y programa las tareas automáticas mediante el Cron Job para consultar la tasa cambiaria a las 7:00 AM y 6:00 PM todos los días.
2.  **[server/config/db.js](file:///f:/Nazariego/plataforma-don-filete/server/config/db.js)**
    *   **Propósito:** Configura e inicializa el Pool de conexiones a MySQL usando `mysql2/promise`. Carga las credenciales del archivo local `.env` y realiza una prueba de conexión rápida al arrancar el servidor. Maneja de manera adaptativa configuraciones seguras con cifrado SSL para bases de datos en la nube.
3.  **[server/controllers/authController.js](file:///f:/Nazariego/plataforma-don-filete/server/controllers/authController.js)**
    *   **Propósito:** Contiene las funciones de lógica de registro, validación compleja de fuerza de contraseñas, login clásico y autenticación externa mediante Google OAuth. Define los middlewares fundamentales `protect` (que decodifica el JWT) y `adminOnly` (que restringe el tráfico a roles OWNER y ADMIN).
4.  **[server/controllers/configController.js](file:///f:/Nazariego/plataforma-don-filete/server/controllers/configController.js)**
    *   **Propósito:** Gestiona la configuración del banner (Hero), el teléfono de WhatsApp de la tienda y la tasa cambiaria del BCV. Contiene la función scraping de consulta secuencial de APIs de divisas (`ve.dolarapi.com` y `pydolarve.org` como respaldo) para mantener la tasa del dólar automatizada.
5.  **[server/controllers/orderController.js](file:///f:/Nazariego/plataforma-don-filete/server/controllers/orderController.js)**
    *   **Propósito:** Registra los pedidos de los clientes. Utiliza sentencias SQL bajo transacción (Commit/Rollback) para asegurar que el pedido general en `orders` y los productos específicos en `order_items` se guarden juntos con éxito.
6.  **[server/controllers/productController.js](file:///f:/Nazariego/plataforma-don-filete/server/controllers/productController.js)**
    *   **Propósito:** Administra el catálogo de carnes. Controla la creación, edición, borrado lógico (Soft Delete) y la desactivación rápida de stock de productos. Elimina físicamente las fotos antiguas del disco local cuando el administrador sube una nueva imagen para un producto.
7.  **[server/routes/productRoutes.js](file:///f:/Nazariego/plataforma-don-filete/server/routes/productRoutes.js)**
    *   **Propósito:** Expone los endpoints de productos. Vincula métodos HTTP específicos con sus controladores (ej. `GET /` al lector general, `POST /` protegido con seguridad Multer y middlewares de administración para la carga de imágenes).

---

### ⚛️ Frontend (React Cliente)

8.  **[client/src/main.jsx](file:///f:/Nazariego/plataforma-don-filete/client/src/main.jsx)**
    *   **Propósito:** Es el punto de arranque de React en el navegador. Vincula el código React al div principal (`#root`) del HTML. Envuelve el proyecto con `GoogleOAuthProvider` para habilitar el login directo con Google en todo el cliente.
9.  **[client/src/App.jsx](file:///f:/Nazariego/plataforma-don-filete/client/src/App.jsx)**
    *   **Propósito:** Contiene las rutas completas de la web mediante React Router DOM. Organiza las pantallas en rutas públicas y privadas. Envuelve los componentes dentro de los proveedores globales de estado (`AuthProvider`, `ConfigProvider`, `CurrencyProvider` y `CartProvider`).
10. **[client/src/services/api.js](file:///f:/Nazariego/plataforma-don-filete/client/src/services/api.js)**
    *   **Propósito:** Archivo maestro que configura la URL base de Axios (que detecta dinámicamente la IP de desarrollo para facilitar pruebas en redes de área local). Configura los interceptores automáticos de envío de JWT y redireccionador por expiración de sesión.
11. **[client/src/context/CartContext.jsx](file:///f:/Nazariego/plataforma-don-filete/client/src/context/CartContext.jsx)**
    *   **Propósito:** Proveedor del carrito de compras. Define los estados y funciones lógicas reutilizables en toda la web para sumar productos, restar cantidades, vaciar el carrito y calcular subtotales de compra sobre el catálogo de carnes.
12. **[client/src/context/CurrencyContext.jsx](file:///f:/Nazariego/plataforma-don-filete/client/src/context/CurrencyContext.jsx)**
    *   **Propósito:** Contexto que controla la visualización de la moneda en la web (USD/VES). Proporciona la función `formatPrice` que multiplica automáticamente el precio en dólares por la tasa actual del BCV si el usuario selecciona ver la web en Bolívares.
13. **[client/src/context/ConfigContext.jsx](file:///f:/Nazariego/plataforma-don-filete/client/src/context/ConfigContext.jsx)**
    *   **Propósito:** Provee la configuración global de identidad de la tienda. Al arrancar la web, consulta `/api/config` y entrega a toda la web los colores, textos del banner principal, estado abierto/cerrado de la carnicería y logotipos.
14. **[client/src/pages/public/CatalogPage.jsx](file:///f:/Nazariego/plataforma-don-filete/client/src/pages/public/CatalogPage.jsx)**
    *   **Propósito:** Interfaz pública del catálogo. Renderiza la lista de carnes, barra de búsqueda en tiempo real, filtros interactivos por categorías de animales (Res, Pollo, Combos, Cerdo) y botones rápidos para añadir cortes al carrito.
15. **[client/src/pages/public/CheckoutPage.jsx](file:///f:/Nazariego/plataforma-don-filete/client/src/pages/public/CheckoutPage.jsx)**
    *   **Propósito:** Formulario de finalización de compra. Solicita datos del receptor (Nombre, CI, Teléfono, Dirección) y genera de forma dinámica el enlace de WhatsApp final detallando los montos en dólares y bolívares calculados según la tasa del BCV del día.
16. **[client/src/pages/admin/AdminDashboard.jsx](file:///f:/Nazariego/plataforma-don-filete/client/src/pages/admin/AdminDashboard.jsx)**
    *   **Propósito:** Panel visual de gerencia. Carga estadísticas de ventas mensuales, conteo de órdenes activas e ingresos totales netos en dólares y bolívares en base a consultas agregadas realizadas a la base de datos MySQL.

---

## 🛠️ Módulo 3: Explicación de Código de Bloques Específicos

En las defensas técnicas, los evaluadores suelen apuntar a bloques particulares de código. Aquí tienes la explicación línea por línea de los bloques solicitados:

### Bloque A: Custom Hooks e Inyección de Contextos (`useConfig`)
Ubicación: [client/src/context/ConfigContext.jsx:L36-L42](file:///f:/Nazariego/plataforma-don-filete/client/src/context/ConfigContext.jsx#L36-L42)

```javascript
export const useConfig = () => {
    const context = useContext(ConfigContext);
    if (!context) {
        throw new Error('useConfig debe usarse dentro de un ConfigProvider');
    }
    return context;
};
```

#### Explicación Técnica Línea por Línea:
1.  `export const useConfig = () => {`: Declara y exporta una función JavaScript que actúa como un **hook personalizado** reutilizable.
2.  `const context = useContext(ConfigContext);`: Utiliza el hook nativo de React `useContext` para buscar y conectarse al canal de datos de `ConfigContext` (el cual contiene la configuración global de la tienda: colores, estados, etc.).
3.  `if (!context) {`: Condición de seguridad extrema. Si la variable `context` es nula o indefinida, significa que un programador intentó invocar esta función en un componente que está fuera del contenedor central `ConfigProvider` en el archivo enrutador.
4.  `throw new Error('useConfig debe usarse dentro de un ConfigProvider');`: Dispara una alerta de error en la consola del desarrollador detallando exactamente la regla que rompió en el código.
5.  `return context;`: Si la condición es correcta, devuelve el objeto que contiene las variables y funciones lógicas de configuración listas para ser usadas en el componente.

---

### Bloque B: Declaración de Múltiples Estados locales con `useState`
Ubicación: [client/src/pages/admin/AdminEmployees.jsx:L8-L11](file:///f:/Nazariego/plataforma-don-filete/client/src/pages/admin/AdminEmployees.jsx#L8-L11)

```javascript
const [employees, setEmployees] = useState([]);
const [searchTerm, setSearchTerm] = useState('');
const [isModalOpen, setIsModalOpen] = useState(false);
const [editingEmployee, setEditingEmployee] = useState(null);
```

#### Explicación Técnica Línea por Línea:
1.  `const [employees, setEmployees] = useState([]);`: Crea el estado `employees` inicializado como un array vacío `[]`. `setEmployees` es la función exclusiva encargada de modificar esta lista de empleados en el componente cuando se carguen de la base de datos.
2.  `const [searchTerm, setSearchTerm] = useState('');`: Inicializa el estado `searchTerm` como una cadena de texto vacía `''`. Se actualiza con cada letra que el administrador escribe en el cuadro de búsqueda para filtrar la lista de trabajadores en tiempo real.
3.  `const [isModalOpen, setIsModalOpen] = useState(false);`: Inicializa un valor booleano en `false` para rastrear si el modal flotante de creación/edición de empleados debe mostrarse en pantalla (`true`) o mantenerse oculto (`false`).
4.  `const [editingEmployee, setEditingEmployee] = useState(null);`: Inicializa este estado en `null`. Sirve para identificar la acción del modal: si es `null`, el modal actúa para crear un "Nuevo Empleado"; si tiene guardado el objeto de un empleado, el modal se auto-rellena en modo "Editar Empleado" con los datos correspondientes.

---

### Bloque C: Renderizado Condicional de la UI
Ubicación: [client/src/pages/admin/AdminEmployees.jsx:L234-L244](file:///f:/Nazariego/plataforma-don-filete/client/src/pages/admin/AdminEmployees.jsx#L234-L244)

```javascript
{isModalOpen && (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-brand-brown w-full max-w-md rounded-2xl border border-brand-orange/30 shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="p-6 border-b border-brand-brown-light/20 flex justify-between items-center bg-brand-brown-dark/50 rounded-t-2xl">
                <h2 className="text-xl font-bold font-display text-white">
                    {editingEmployee ? 'Editar Empleado' : 'Nuevo Empleado'}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="text-brand-gray hover:text-white hover:bg-white/10 p-2 rounded-full transition-colors">
                    <FaTimes />
                </button>
            </div>
            ...
```

#### Explicación Técnica Línea por Línea:
1.  `{isModalOpen && (`: Evalúa el estado booleano `isModalOpen`. En JavaScript, si la parte izquierda de un operador `&&` (AND) es falsa, la evaluación se detiene de inmediato (cortocircuito) y no se renderiza nada. Si es verdadera, procesa la parte derecha (el código HTML/JSX del Modal flotante).
2.  `bg-black/80 backdrop-blur-sm`: Clases de Tailwind CSS que oscurecen la pantalla trasera (el fondo) al 80% y le añaden un efecto borroso translúcido para centrar la atención del usuario en el formulario.
3.  `{editingEmployee ? 'Editar Empleado' : 'Nuevo Empleado'}`: Utiliza un operador ternario lógico en JS. Si `editingEmployee` contiene datos (verdadero), escribe en pantalla el título "Editar Empleado"; si está vacío (falso/nulo), escribe "Nuevo Empleado".
4.  `onClick={() => setIsModalOpen(false)}`: Vincula un evento de clic al botón con forma de equis (`FaTimes`). Cuando el usuario presiona este botón, la función cambia el estado a `false`, lo que provoca que en el siguiente ciclo de renderizado React retire el modal de la pantalla.

---

### Bloque D: Scraper e Integración Financiera de Tasa BCV (Backend)
Ubicación: [server/controllers/configController.js:L368-L424](file:///f:/Nazariego/plataforma-don-filete/server/controllers/configController.js#L368-L424)

```javascript
const performBcvSyncInternal = async () => {
    try {
        let newRate = null;

        // INTENTO 1: API pública dolarapi.com
        try {
            const response1 = await fetch('https://ve.dolarapi.com/v1/dolares/oficial');
            if (response1.ok) {
                const text = await response1.text();
                try {
                    const data1 = JSON.parse(text);
                    newRate = data1.promedio; 
                } catch (e) {
                    console.log("Error parseando JSON de dolarapi.com", e);
                }
            }
        } catch (err) {
            console.log("Intento 1 falló (dolarapi.com). Probando respaldo...");
        }

        // INTENTO 2: API de respaldo (pydolarve.org)
        if (!newRate) {
            try {
                const response2 = await fetch('https://pydolarve.org/api/v1/dollar?page=bcv');
                if (response2.ok) {
                    const text = await response2.text();
                    try {
                        const data2 = JSON.parse(text);
                        newRate = data2.monitors.bcv?.price || data2.monitors.usd?.price; 
                    } catch(e) {
                        console.log("Error parseando JSON de pydolarve.org", e);
                    }
                }
            } catch (err) {
                console.log("Intento 2 falló (pydolarve.org).");
            }
        }

        // Si ambas APIs fallan o devuelven valores nulos
        if (!newRate || isNaN(newRate)) {
            throw new Error('Las APIs de consulta están caídas en este momento.');
        }

        // Guardamos la tasa correcta en la Base de Datos
        await pool.query(
            'UPDATE store_config SET bcv_rate = ?, bcv_last_update = NOW() WHERE id = 1',
            [newRate]
        );
        
        console.log(`[CRON] Tasa BCV sincronizada automáticamente: Bs. ${newRate}`);
        return { success: true, rate: newRate };

    } catch (error) {
        console.error("[CRON] Error sincronizando BCV:", error.message || error);
        return { success: false, error: 'Falló la conexión automática con el Banco Central.' };
    }
};
```

#### Explicación Paso a Paso del Motor BCV:
1.  **Inicialización:** Crea una variable vacía `newRate` destinada a almacenar la tasa del dólar recuperada.
2.  **Consulta Primaria:** Llama de forma asíncrona a la API externa `dolarapi.com`. Si la red responde de forma correcta, convierte la respuesta de texto plano a formato JSON y lee el valor de la clave `promedio` (la tasa oficial promedio reportada por el Banco Central de Venezuela).
3.  **Mapeo de Errores y Plan B:** Si la primera API tiene problemas de caída de servidor o bloqueos de red en Venezuela (muy común con DNS locales), el código captura el error y salta inmediatamente al **Intento 2**. Llama a la API de respaldo de la comunidad `pydolarve.org` buscando el parámetro `monitors.bcv.price`.
4.  **Validación Robusta:** Evalúa si `newRate` es una tasa numérica válida y no un valor nulo o texto erróneo para prevenir corrupciones matemáticas en la contabilidad.
5.  **Inyección en Base de Datos:** Realiza un `UPDATE` en la tabla `store_config` asignando el nuevo precio del dólar oficial y estampando la fecha/hora exacta de la sincronización en la columna `bcv_last_update`.
6.  **Automatización (Cron Job en index.js):** Esta función corre de forma automática cada vez que el servidor se inicia y se ejecuta de forma repetida todos los días hábiles a las 7:00 AM y a las 6:00 PM (horas donde el Banco emite sus balances cambiarios en el país).
