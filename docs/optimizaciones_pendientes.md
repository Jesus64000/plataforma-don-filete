# Optimizaciones Pendientes

Este documento reúne las mejoras técnicas y funcionales que conviene hacer en una segunda fase del proyecto. La idea es usarlo como backlog de trabajo para organizar el mantenimiento, reducir deuda técnica y preparar la plataforma para crecer sin romperse.

## Objetivo

La plataforma ya cubre el flujo principal de tienda, pedidos, autenticación y administración. Las optimizaciones pendientes se enfocan en tres metas:

- hacer el código más mantenible;
- reducir riesgo de errores en producción;
- preparar el sistema para escalar con menos esfuerzo.

## Prioridad Alta

### 1. Separar la autenticación en middlewares reales

Hoy la lógica de protección y validación de roles vive dentro del controller de autenticación. Eso funciona, pero mezcla responsabilidades y vuelve más difícil reutilizar reglas de acceso.

Qué conviene hacer:

- mover la validación de token a un middleware dedicado;
- mover la validación de roles a otro middleware reutilizable;
- dejar los controllers solo para lógica de negocio.

Beneficio:

- código más limpio;
- rutas más fáciles de mantener;
- menos riesgo de duplicar lógica de seguridad.

### 2. Dejar de modificar el esquema de base de datos dentro de controllers

Actualmente hay lógica que crea tablas o agrega columnas al vuelo cuando se consulta configuración. Eso evita bloqueos al inicio, pero es una mala práctica para producción porque el esquema queda escondido dentro de la aplicación.

Qué conviene hacer:

- sacar esas operaciones a migraciones o scripts de instalación;
- documentar el esquema real de la base de datos;
- evitar `CREATE TABLE` y `ALTER TABLE` dentro de endpoints normales.

Beneficio:

- despliegues más confiables;
- menos sorpresas entre ambientes;
- más fácil hacer mantenimiento y rollback.

### 3. Validar todos los datos de entrada

Hoy la validación parece hacerse de forma manual y distribuida entre varios controllers. Eso abre la puerta a errores por datos mal formados o incompletos.

Qué conviene hacer:

- definir validadores de esquema para login, registro, productos, órdenes y configuración;
- responder con errores claros cuando falten campos o el formato no sea correcto;
- evitar que la lógica de negocio asuma tipos incorrectos.

Beneficio:

- menos errores de runtime;
- contratos más claros entre frontend y backend;
- mejor experiencia de usuario.

### 4. Crear manejo centralizado de errores

Muchos endpoints manejan errores con `try/catch` propio. Eso funciona, pero termina repitiendo lógica y hace difícil estandarizar respuestas.

Qué conviene hacer:

- crear un middleware global de errores;
- unificar formato de respuesta para errores 400, 401, 403, 404 y 500;
- registrar errores internos con más contexto técnico.

Beneficio:

- debugging más rápido;
- respuestas consistentes para frontend;
- menos código repetido.

## Prioridad Media

### 5. Definir una estrategia formal de migraciones

El proyecto ya muestra señales de cambios manuales frecuentes en la base de datos. Eso indica que hace falta un proceso más ordenado para evolucionar el esquema.

Opciones:

- mantener SQL directo, pero con migraciones versionadas;
- adoptar un ORM o query builder solo si realmente aporta valor al equipo;
- documentar cambios de esquema por versión.

Beneficio:

- control de cambios;
- menos scripts temporales sueltos;
- más facilidad para instalar el proyecto desde cero.

### 6. Limpiar scripts de prueba y reparación dispersos en la raíz

En la raíz hay varios archivos tipo `check`, `fix`, `tmp` y pruebas manuales. Eso muestra que el proyecto pasó por muchas correcciones puntuales, pero hoy ensucia la estructura.

Qué conviene hacer:

- mover esos scripts a una carpeta `scripts/` o `tools/`;
- separar lo que es diagnóstico temporal de lo que sí se usa de forma estable;
- eliminar duplicados o scripts obsoletos.

Beneficio:

- raíz del proyecto más limpia;
- mejor lectura para nuevos desarrolladores;
- menor confusión sobre qué archivo sí se usa.

### 7. Fortalecer el backend con pruebas reales

Ahora mismo no hay una base de tests útil en el servidor. Eso limita la capacidad de refactorizar con confianza.

Qué conviene probar primero:

- login y protección de rutas;
- creación de órdenes;
- actualización de productos;
- lectura de configuración;
- casos de error en validación.

Beneficio:

- menos regresiones;
- más confianza para cambios grandes;
- mejor control de calidad.

### 8. Normalizar la configuración del frontend

El cliente arma la URL de la API desde el host actual. Eso ayuda en local, pero conviene dejarlo más explícito por entorno para producción y pruebas.

Qué conviene hacer:

- usar variables de entorno claras para API base;
- evitar depender de inferencias automáticas del hostname;
- documentar configuración local, staging y producción.

Beneficio:

- menos fallas por despliegue;
- frontend más portable;
- configuración más profesional.

## Prioridad Baja

### 9. Mejorar la capa de observabilidad

Hoy el proyecto ya tiene logs básicos, pero todavía puede crecer mucho en trazabilidad.

Qué conviene hacer:

- registrar eventos críticos de órdenes, auth y sincronización;
- centralizar logs de error;
- incluir más contexto en eventos importantes.

Beneficio:

- diagnóstico más rápido;
- mejor soporte operativo;
- más control sobre fallos intermitentes.

### 10. Preparar dockerización del proyecto

Si el objetivo es desplegar con más consistencia, Docker ayuda bastante a estandarizar el entorno.

Qué conviene hacer:

- crear `Dockerfile` para frontend y backend;
- preparar `docker-compose` con MySQL;
- documentar variables de entorno necesarias.

Beneficio:

- menos problemas entre máquinas;
- despliegue más repetible;
- onboarding más rápido.

### 11. Revisar experiencia de usuario en pantallas críticas

El sistema funciona, pero aún puede mejorar bastante en feedback visual y claridad operativa.

Qué conviene revisar:

- mensajes de error de login y checkout;
- estados vacíos en catálogo, pedidos y dashboard;
- confirmaciones antes de acciones destructivas;
- consistencia visual entre módulos.

Beneficio:

- menos fricción para el usuario final;
- menos errores operativos;
- sensación de producto más sólido.

## Riesgos Actuales

- mezcla de lógica de negocio con migraciones temporales;
- ausencia de tests automáticos;
- falta de separación fuerte entre middleware y controller;
- dependencias de entorno que pueden complicar producción;
- scripts utilitarios dispersos que dificultan mantenimiento.

## Recomendación de Orden de Trabajo

Si se va a trabajar por fases, este sería el orden más razonable:

1. separar middlewares y limpiar autenticación;
2. quitar migraciones del runtime y formalizar el esquema;
3. agregar validaciones de entrada;
4. crear manejo global de errores;
5. agregar tests básicos;
6. limpiar scripts y documentación técnica;
7. preparar despliegue y observabilidad.

## Tareas Sugeridas para la Siguiente Fase

- crear carpeta `middlewares/` en el backend;
- mover la lógica de auth fuera de controllers;
- definir validadores para órdenes y productos;
- crear una carpeta de migraciones o scripts SQL versionados;
- preparar tests básicos de backend;
- revisar variables de entorno del frontend y backend;
- limpiar scripts temporales de la raíz.

## Cierre

Este documento no describe trabajo urgente, sino la lista de mejoras que más probablemente van a dar estabilidad y orden al proyecto. Si se ejecutan en el orden correcto, la plataforma gana mantenibilidad sin frenar el desarrollo funcional.