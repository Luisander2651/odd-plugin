# Specs

Un **spec** es una unidad de trabajo con criterios de aceptación verificables, que {{APROBADOR}} aprueba antes de programarla. Cada spec se implementa en su propia rama y llega a la rama principal con un PR.

- `funcionamiento.md` dice **qué** hace el sistema; `guia-tecnica.md`, **cómo** en general; `decisiones.md`, **por qué**.
- Un spec dice **qué se construye ahora, cómo se sabe que está terminado y qué queda fuera**. Cita esos documentos; no copia sus reglas.
- Hay dos tamaños (lo decide `/odd:cambio`):
  - **Mini-spec (M):** [plantilla-mini.md](plantilla-mini.md). Objetivo, de 3 a 6 criterios y fuera de alcance. Sin plan de tareas.
  - **Spec completo (L):** [plantilla.md](plantilla.md). Con datos, API, seguridad, plan de tareas y delegación.
- El procedimiento está en la skill `odd:spec` (`/odd:spec`).

## Estados

| Estado           | Significa                                                   |
| ---------------- | ----------------------------------------------------------- |
| **Por redactar** | Solo existe en este índice                                  |
| **Borrador**     | Redactado; espera revisión                                  |
| **Aprobado**     | Se aprobó; se puede programar                               |
| **En progreso**  | Hay una rama `spec/NNN-nombre` con trabajo                  |
| **Terminado**    | El PR se fusionó, todos los criterios tienen prueba y pasan |
| **Bloqueado**    | Una pregunta abierta lo bloquea: su número va en "Preguntas" |

## Reglas

- **Se redacta justo antes de programarlo**, no todo de una vez: un spec redactado meses antes se desactualiza.
- **Tamaño:** un spec cabe en un PR que se revisa en menos de una hora (unos 12 criterios). Si sale más grande, se divide **antes** de aprobarlo.
- **El número no decide el orden.** Un spec nuevo, o la parte nueva al dividir, toma el siguiente número libre, pero se coloca en la fase y la posición donde se necesita, aunque quede antes de números menores. La posición en esta lista es el orden de construcción. Nunca se renumera.
- **Si al programar algo no cuadra**, se corrige el spec (y `decisiones.md` si es una decisión) antes de seguir, nunca solo en el código.
- **Dos specs en paralelo** solo si ninguno depende del otro y solo uno agrega migración.
- Los números de spec son independientes de los de decisiones y fixes.
- **El índice es el mapa completo:** todo lo que falta construir está aquí desde el principio, como **Por redactar**, aunque el spec se redacte después. Lo arma y lo revisa `/odd:spec mapa`.
- **Preguntas:** en esa columna van los números de `preguntas-abiertas.md` que tocan al spec. Las que lo **bloquean** van en negritas (**P-01**) y el estado es **Bloqueado**; las demás solo lo afectan, y al redactarlo se anota el supuesto. La pregunta cita los mismos specs en sus columnas "Bloquea" y "Afecta con supuesto".
- **Al responder una pregunta**, los specs que bloqueaba pasan a **Por redactar** (si no los bloquea otra), y los que afectaba se revisan contra la respuesta.

## Índice

<!-- Una tabla por fase, en el orden en que se construye. El número no indica orden; el orden lo da esta lista. -->

### Fase 0 — Base

| Spec | Nombre | Tamaño | Estado | Depende de | Preguntas | Notas |
| ---- | ------ | ------ | ------ | ---------- | --------- | ----- |
