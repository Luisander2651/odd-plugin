# Spec NNN — Nombre corto

<!-- Spec completo (carril L). Copia este archivo como docs/specs/NNN-nombre-corto.md. Borra los comentarios y las secciones que no apliquen (dilo en una línea, no las dejes vacías). -->

- **Estado:** Borrador <!-- Borrador · Aprobado · En progreso · Terminado · Bloqueado (por qué) -->
- **Tamaño:** L
- **Rama:** `spec/NNN-nombre-corto`
- **Depende de:** specs NNN <!-- o "ninguno" -->
- **Aprobado por:** — <!-- nombre, con fecha -->

## Objetivo

<!-- Una o dos frases: qué podrá hacer alguien cuando esto esté terminado. -->

## Referencias

<!-- Cita, no copies. -->

- `funcionamiento.md`, sección N.
- Decisiones NNN.
- Diseño: pantalla "…" (archivo principal y, si hay, función de la lógica legible; sección "Diseño" del perfil).

## Arquitectura

<!-- Componentes de docs/arquitectura.md que toca y flujos que agrega o cambia. Si agrega un componente o una integración, o rompe una regla de dependencia (A-n), dilo y cita la decisión. Si no cambia nada, "Respeta A-1 a A-n; sin cambios a arquitectura.md". -->

## Alcance

## Fuera de alcance

<!-- Lo que se parece pero NO entra, y en qué spec queda. -->

## Datos

<!-- Tablas y columnas nuevas o modificadas, índices y restricciones. Nombre de la migración. Debe ser compatible hacia atrás (docs/deploy.md). -->

## API

<!-- Una fila por ruta o función pública. Los contratos van en la ruta de contratos del perfil. -->

| Método | Ruta | Permiso | Recibe | Devuelve | Errores |
| ------ | ---- | ------- | ------ | -------- | ------- |

## Pantallas

<!-- Qué se construye, con los textos, flujos, atajos y colores del diseño. Cada diferencia con el diseño lleva su decisión de "cambio al diseño". Lo que el diseño simplifica (perfil) no se copia. -->

## Reglas que valida el servidor

<!-- Cada regla con el error que devuelve. -->

## Seguridad

<!-- Amenazas de docs/seguridad.md que toca y qué criterio las cubre. Si no toca ninguna, dilo y por qué. -->

| Amenaza | Qué se exige aquí | Criterio |
| ------- | ----------------- | -------- |
| S-NN    |                   | CA-n     |

## Criterios de aceptación

<!-- Numerados y verificables: Dado / Cuando / Entonces. Hasta unos 12; si son más, divide el spec. -->

- **CA-1:** Dado …, cuando …, entonces ….

## Pruebas

| Criterio | Prueba |
| -------- | ------ |
| CA-1     |        |

## Plan de tareas

<!-- Se llena al empezar a implementar. Riesgo: Alto (sesión principal) · Medio (odd:implementador) · Bajo (odd:auxiliar). Las tareas sin dependencias entre sí van en paralelo. -->

| Tarea | Archivos | Criterios | Riesgo | La hace | Depende de |
| ----- | -------- | --------- | ------ | ------- | ---------- |
| T1    |          | CA-n      |        |         | —          |

## Preguntas abiertas que lo afectan

<!-- Número de docs/preguntas-abiertas.md y supuesto que se toma. -->

## Notas de implementación

<!-- Al terminar: qué cambió respecto al plan y por qué, qué hizo cada agente, qué se corrigió en la revisión y qué quedó sin probar. -->

### Consumo

<!-- La tabla la escriben solos los hooks de odd al terminar cada respuesta en la rama del spec (tokens por modelo y por quién, minutos activos y, si existe .claude/odd-precios.json, costo estimado). Si se trabajó en otra computadora, la tabla de esa computadora se agrega al hacer merge. Abajo, a mano: -->

- **Tareas en paralelo:** cuáles, y cuánto tardó la más larga contra la suma de todas (o "no se delegó").
- **Correcciones de la sesión principal a lo delegado:** cuántas y cuáles.
- **Vueltas de retrabajo:** cuántas veces se le regresó algo a un agente.

