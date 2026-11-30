# Arquitectura

Cómo se divide {{NOMBRE}} en piezas, qué hace cada una, qué puede usar a qué y cómo fluyen los casos principales. Describe el sistema **real**: un cambio que mueve un límite, agrega un componente o cambia un flujo actualiza este documento y lleva su decisión en `docs/decisiones.md`.

- `funcionamiento.md` dice **qué** hace el sistema; `guia-tecnica.md`, el stack y las reglas técnicas; este documento, **cómo se reparte** entre componentes.
- Los specs citan sus secciones (`arquitectura.md §3`) y dicen en "Arquitectura" qué componentes tocan. Un cambio que rompe una regla de dependencia (§3) no se hace sin una decisión.
- Los diagramas van en Mermaid, para que se lean en GitHub y se editen como texto.

## 1. Vista general

<!-- Un párrafo y un diagrama de contexto: el sistema, quién lo usa y con qué sistemas externos habla. -->

```mermaid
flowchart LR
  usuario([Usuario]) --> sistema[{{NOMBRE}}]
  sistema --> externo[(Servicio externo)]
```

## 2. Componentes

<!-- Una fila por componente (servicio, módulo, capa, worker, cron, cliente). "Dónde vive" es la carpeta o el despliegue. -->

| Componente | Qué hace | Dónde vive | Datos que posee | Módulos de `funcionamiento.md` |
| ---------- | -------- | ---------- | --------------- | ------------------------------ |

## 3. Capas y reglas de dependencia

<!-- Qué capa puede usar a cuál, y qué está prohibido. Escribe cada regla de forma que se pueda revisar en un diff o con una prueba ("las rutas no consultan la base directamente: pasan por servicios"). -->

```mermaid
flowchart TD
  rutas[Rutas / API] --> servicios[Servicios]
  servicios --> reglas[Reglas puras]
  servicios --> datos[Acceso a datos]
```

- **A-1:** …
- **A-2:** …

## 4. Flujos principales

<!-- Un diagrama de secuencia por caso que cruza varios componentes o tiene una regla delicada (dinero, permisos, tareas programadas, integraciones). Cita la regla de funcionamiento.md que cumple. -->

### 4.1 …

```mermaid
sequenceDiagram
  participant C as Cliente
  participant A as API
  participant D as Base de datos
  C->>A: petición
  A->>D: consulta
  D-->>A: resultado
  A-->>C: respuesta
```

## 5. Integraciones

<!-- Un renglón por servicio externo: para qué, cómo se llama (SDK, HTTP, cola), secretos, límites o cuotas, y qué pasa si falla. -->

| Servicio | Para qué | Cómo | Secretos | Límites | Si falla |
| -------- | -------- | ---- | -------- | ------- | -------- |

## 6. Despliegue

<!-- Dónde corre cada componente en cada entorno. Los pasos para publicar están en docs/deploy.md. -->

## 7. Decisiones de arquitectura

<!-- Lista de las decisiones de docs/decisiones.md que dieron forma a este documento, con su número. -->
