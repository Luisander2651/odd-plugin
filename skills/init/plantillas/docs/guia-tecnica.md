# Guía técnica

Cómo está hecho el sistema en general. Los specs citan sus secciones.

## 1. Stack

{{STACK}}

## 2. Estructura del código

<!-- Carpetas y qué va en cada una. Los componentes, las capas y sus reglas de dependencia están en docs/arquitectura.md; aquí solo cómo se ven en el árbol de carpetas. -->

## 3. Reglas técnicas

<!-- Las reglas que ningún cambio rompe (por ejemplo: dinero en centavos, validación en el servidor, transacciones). -->

## 4. Modelo de datos

<!-- Tablas o entidades principales y sus relaciones. -->

## 5. Pruebas

<!-- Qué se prueba con qué herramienta, dónde viven las pruebas y cómo se corren. -->

## 6. Entornos y límites

<!-- Local, pruebas, producción; límites del proveedor que condicionan el diseño. -->

## 7. Cómo documentar mientras se programa

- `docs/decisiones.md`: toda decisión de negocio o arquitectura, con número y fecha.
- `docs/progreso.md`: qué se hizo y qué sigue, al cerrar cada sesión.
- `docs/specs/` y `docs/fixes/`: un documento por spec o fix, con su índice en `LEEME.md`.
- `docs/arquitectura.md`: componentes, capas y reglas de dependencia, flujos con diagrama e integraciones. Se actualiza en el mismo PR que mueve un límite o agrega un componente.
- `docs/seguridad.md`: amenazas, herramientas, riesgos aceptados y pendientes.
- `docs/deploy.md` y `docs/versiones.md`: cómo se publica y qué trae cada versión.
