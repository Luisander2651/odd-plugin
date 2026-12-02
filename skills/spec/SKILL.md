---
name: spec
description: Redacta, aprueba, implementa y cierra specs de docs/specs/ en un proyecto con odd, en dos tamaños - mini-spec (M) y spec completo (L, con plan de tareas y delegación por riesgo). Úsala desde odd:cambio, cuando se pida una funcionalidad nueva o cambiar cómo funciona algo, para saber en qué va un spec ("/odd:spec 005", "redacta el spec de caja", "¿en qué va el 003?"), o con "mapa" para armar o revisar el índice completo de specs por fase con sus preguntas abiertas ("/odd:spec mapa", "¿qué specs faltan?", "¿qué está bloqueado?"). No la uses para errores de algo ya fusionado (odd:fix) ni para texto, formato o documentación (carril XS de odd:cambio).
argument-hint: '[número o nombre del spec | mapa]'
---

# Specs

Un spec es una unidad de trabajo con criterios de aceptación que el aprobador aprueba **antes** de programarla.

Antes de cualquier paso, lee:

- `.claude/odd.md` (el perfil): quién aprueba, comandos, documentos, dominios de riesgo alto, contratos, migraciones, delegación, rama principal e idioma. Sigue también su subsección en "Reglas adicionales por skill". Si no existe, sugiere `/odd:init` y detente.
- `docs/specs/LEEME.md` (índice, estados y reglas) y la plantilla del tamaño: `plantilla-mini.md` (M) o `plantilla.md` (L).

Con `mapa`, ve a "Mapa de specs" (abajo).

## Tamaño

Si viene de `odd:cambio`, el tamaño ya está decidido. Si no, usa los límites de "Carriles" del perfil: **M** hasta 6 criterios y un módulo, sin funcionalidad nueva en riesgo alto; **L** lo demás. Si un M crece al redactarlo o al programarlo, pásalo a L en cuanto lo sepas y dilo.

Identifica el spec y su **estado**; el estado define el paso:

| Estado               | Paso                                                    |
| -------------------- | ------------------------------------------------------- |
| Por redactar         | 1. Redactar                                             |
| Borrador             | 2. Pedir aprobación                                     |
| Aprobado             | 3. Implementar                                          |
| En progreso          | 3. Continuar                                            |
| Terminado            | Solo informar                                           |
| Bloqueado            | Decir qué pregunta lo bloquea (`P-NN`) y a quién se le pregunta; no se redacta |
| No está en el índice | Proponer fase, **posición** (antes o después de qué spec), número y nombre, cruzarlo con las preguntas abiertas y agregarlo al redactarlo |

## 1. Redactar

1. Lee lo que el spec cita o debería citar: las secciones de los documentos del perfil (qué, cómo, por qué) y las preguntas abiertas que lo afectan. **Solo las secciones que aplican.**
   - Lee en `docs/arquitectura.md` los componentes y flujos que toca. En la sección **Arquitectura** del spec (L) o en su línea (M), di qué componentes toca y si agrega o cambia alguno. Si el spec necesita romper una regla de dependencia (`A-n`), dilo: requiere una decisión al aprobarlo.
   - **Si toca pantallas** y el perfil tiene "Diseño": ubica la pantalla en `diseno/LEEME.md` y léela en el archivo principal (y en la lógica legible, si hay). Si la copia tiene más de un mes o el usuario dice que cambió, pregunta si hay que correr `/odd:diseno actualizar` antes de redactar.
2. Revisa los specs de los que depende, para no repetir ni contradecir.
3. Copia la plantilla a `docs/specs/NNN-nombre-corto.md` y llénala:
   - **Cita, no copies.**
   - **Fuera de alcance** siempre lleva algo.
   - Cada criterio es verificable con una prueba automática; si alguno solo se revisa a mano, dilo.
   - Revisa la columna "Preguntas" de su fila y `docs/preguntas-abiertas.md`. Si una pregunta lo **bloquea**, detente: el spec pasa a **Bloqueado** y dices cuál. Si solo lo afecta, anota el supuesto en "Preguntas abiertas que lo afectan". Si al redactarlo aparece una pregunta nueva, agrégala con el siguiente número y crúzala con el spec.
   - **Diseño:** cita la pantalla. Cada diferencia con el diseño se dice en el spec y se registra al aprobarlo como "cambio al diseño" en `docs/decisiones.md`; lo que el diseño simplifica (perfil) no se copia. Al aprobar, anota el spec en la columna "Specs" de `diseno/LEEME.md`.
   - **L:** llena también Datos, API, Pantallas, Reglas del servidor y **Seguridad** (amenazas de `docs/seguridad.md` convertidas en criterios; si no toca ninguna, dilo y por qué). Borra las secciones que no aplican con una línea.
   - **M:** si toca algo de `docs/seguridad.md`, nómbralo en Notas y súbelo a L si exige criterios propios.
4. **Tamaño:** si pasa de unos 12 criterios (o de 6 en M), propón dividirlo o subirlo antes de seguir.
5. Estado **Borrador** en el spec y en el índice.

## 2. Pedir aprobación

Presenta al aprobador un resumen corto: objetivo, fuera de alcance, criterios y supuestos. En M, en un solo mensaje. **Detente y espera. No programes nada antes de que lo apruebe.**

- Si pide cambios, corrige y vuelve a presentar.
- Si decide algo de negocio o arquitectura, regístralo en `docs/decisiones.md` y actualiza `docs/funcionamiento.md`, `docs/guia-tecnica.md` o `docs/arquitectura.md` si cambia cómo funciona algo.
- Si con eso responde una pregunta abierta, sigue "Responder una pregunta" (abajo).
- Al aprobarlo: estado **Aprobado** y "Aprobado por: nombre, AAAA-MM-DD", en el spec y en el índice.

## 3. Implementar

1. Rama `spec/NNN-nombre-corto` desde la rama principal actualizada. Estado **En progreso**.
2. **L con delegación** (el perfil dice "Delegar: sí"): llena el **Plan de tareas** y sigue "Plan de tareas y delegación" (abajo). **M**, o L sin delegación: lo hace la sesión principal, sin plan de tareas.
3. Sigue la estructura y las reglas técnicas de `docs/guia-tecnica.md` y del perfil ("Reglas técnicas que no se rompen"), y los componentes y reglas de dependencia de `docs/arquitectura.md`. Si el spec agrega un componente, una integración o un flujo, actualiza `arquitectura.md` en la misma rama.
4. Cada criterio tiene **al menos una prueba**. Llena la tabla de pruebas.
5. Si el spec trae migración, aplícala en local antes de revisar a mano. Nada contra la base remota sin confirmación del aprobador y sin el respaldo del perfil.
6. Si algo del spec no cuadra al programar, **detente**: corrige el spec (y `decisiones.md` si es una decisión) con el aprobador, y después sigue.
7. Pruebas, lint, formato (y tipos si el perfil los trae) pasan.
8. **Revisión de arquitectura** (antes del PR, en la sesión principal): revisa el diff contra `docs/arquitectura.md`:
   - cada regla de dependencia (`A-n`) se cumple (por ejemplo, ninguna ruta consulta la base sin pasar por su servicio);
   - el código nuevo vive en el componente que le toca según la tabla de componentes;
   - si agregó un componente, una integración o un flujo, `arquitectura.md` ya lo describe, con su diagrama.
   Si algo no cumple, corrígelo o, si fue a propósito, detente: va con decisión y con `arquitectura.md` actualizado. Anota el resultado en una línea de Notas de implementación y en la descripción del PR ("Arquitectura: respeta A-1 a A-4" o qué cambió).
9. **Seguridad:** en **L** siempre, y en **M** si toca un dominio de riesgo alto, el servidor, permisos o datos: corre `odd:seguridad` (Revisar). Un hallazgo crítico o alto se corrige antes del PR, salvo que el aprobador acepte el alto como riesgo. Si en M no se corre, anota por qué.

## 4. Cerrar

1. Llena **Notas de implementación**: qué cambió respecto a lo previsto, por qué, y qué quedó sin probar.
2. Anota la sesión en `docs/progreso.md`.
3. Commit, push y PR hacia la rama principal. La descripción lleva el enlace al spec, los criterios marcados (`- [x] CA-1 …`) diciendo cuáles se revisaron a mano, la línea "Arquitectura" y la sección "Seguridad" si se corrió.
4. Estado **Terminado** cuando se fusiona el PR. Si se fusiona en esta sesión, actualízalo en el spec y en el índice; si no, lo hace la siguiente sesión.

## Mapa de specs

**El número no decide el orden.** Un spec nuevo toma el siguiente número libre, pero se coloca en la fase y en la posición donde se necesita, aunque quede antes de specs con número menor (por ejemplo, el 015 justo después del 001). La posición en el índice es el orden de construcción. Nunca se renumera un spec que ya existe.

El índice de `docs/specs/LEEME.md` es el mapa de **todo** lo que falta construir, no solo de lo redactado. Se arma al iniciar el proyecto (lo ofrece `odd:init`) y se revisa cuando `docs/funcionamiento.md` crece o cambia.

1. Lee `docs/funcionamiento.md` (módulos, pantallas o casos de uso), `docs/guia-tecnica.md` (estructura y orden de construcción, si lo trae), `docs/arquitectura.md` (componentes y flujos: un componente nuevo o una integración suele ser su propio spec), `docs/decisiones.md`, `docs/preguntas-abiertas.md` y el índice actual. Si hay diseño, la tabla "Pantallas" de `diseno/LEEME.md`.
2. **Propón las fases** en el orden en que conviene construir: primero la base (estructura, acceso, lo que todo lo demás usa) y después cada módulo. Una fase por módulo o por meta visible ("vender en mostrador", "panel de administración").
3. **Propón los specs** de cada fase, en el orden en que se construyen: número (siguiente libre; no renumeres los que existen), nombre, tamaño tentativo (M o L, según los límites del perfil), de qué specs depende y estado **Por redactar**. Un spec nuevo va en la posición donde se necesita, aunque su número sea mayor que el de los que quedan después. Un módulo grande se divide en varios specs desde aquí.
   - **Specs de base que casi todo proyecto necesita.** Si el índice no los tiene (busca por nombre y revisa si existe `.github/workflows/` u otro CI), propón en la Fase 0, justo después del esqueleto:
     - **CI de calidad y seguridad:** un workflow en cada PR con los comandos del perfil (pruebas, lint, formato, tipos) y un escáner de dependencias o de código, más actualizaciones automáticas de dependencias (Dependabot o similar). Llena "Seguridad automática" del perfil y la tabla "Herramientas automáticas" de `docs/seguridad.md`.
     - **Publicación:** entornos (pruebas y producción), el modo de despliegue de "Publicación" del perfil (manual o por Action desde la tag), la versión de la app, secretos del despliegue y los pasos de `docs/deploy.md`.
     Si el proyecto ya decidió no tener alguno, no lo propongas y dilo en una línea.
4. **Cruza cada spec con las preguntas abiertas.** Por cada pregunta, decide si **bloquea** el spec (no se puede redactar sin la respuesta: faltan los datos que crea o la regla central que implementa) o solo lo **afecta** (se redacta con el supuesto). Ante la duda, propón "afecta" y dilo. Un spec con alguna pregunta que lo bloquea queda en **Bloqueado**.
5. Si una pregunta apunta a módulos y no a specs, reescribe su "Bloquea" y "Afecta con supuesto" con los números de spec.
6. **Presenta la propuesta** en un mensaje: las fases con sus specs y estados, y aparte la lista de bloqueos (`P-01 bloquea 004, 006 y 009`). Las dudas de "bloquea o afecta" y el visto bueno van con `AskUserQuestion` si la tienes (una pregunta por duda, opciones "Solo afecta (Recomendado)" / "Bloquea", o al revés según tu recomendación). **Detente y espera.**
7. Con el visto bueno: escribe las tablas por fase en `docs/specs/LEEME.md` (conserva las filas que ya existen, con su estado) y las columnas "Bloquea" y "Afecta con supuesto" en `docs/preguntas-abiertas.md`. Una línea en `docs/progreso.md`. Es un cambio de documentación: rama `docs/mapa-specs` con su PR, o commit en la rama actual si así se trabaja.

## Responder una pregunta

Cuando una pregunta abierta se responde (al aprobar un spec, en una decisión o porque el usuario lo dice):

1. Registra la decisión en `docs/decisiones.md` y mueve la pregunta a "Respondidas" con su número de decisión.
2. Los specs que **bloqueaba** pasan a **Por redactar** si no los bloquea otra pregunta. Anótalos en "Specs que se desbloquearon".
3. Los specs que **afectaba** con un supuesto distinto de la respuesta: si están en Borrador o Aprobado, corrígelos con el aprobador; si están Terminados, propón un cambio con `odd:cambio`.
4. Quita el número de la pregunta de la columna "Preguntas" del índice y di qué specs quedaron libres.

## Plan de tareas y delegación (solo L)

La sesión principal **orquesta**: divide el spec en tareas, asigna cada una por riesgo, decide qué corre en paralelo y revisa todo antes de juntarlo.

### Armar el plan

1. Divide el spec en tareas chicas, cada una con sus archivos y los criterios que cubre.
2. Llena la tabla **Plan de tareas**: tarea, archivos, criterios, riesgo, quién la hace y de qué depende.
3. Preséntala al aprobador en pocas líneas y espera su visto bueno.

### Riesgo y quién la hace

| Riesgo    | Qué entra                                                                                                         | La hace                 |
| --------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------- |
| **Alto**  | Los dominios de riesgo alto del perfil, los contratos, todo lo que cubra una amenaza de `docs/seguridad.md`        | Sesión principal        |
| **Medio** | Rutas o pantallas sin riesgo alto, migraciones, pruebas de integración                                            | Agente `odd:implementador` |
| **Bajo**  | Borradores de documentación, formato, arreglos de lint sin cambio de lógica, datos de prueba                       | Agente `odd:auxiliar`   |

- **Ante la duda, sube el riesgo.**
- La revisión de seguridad, los cambios a `docs/decisiones.md` y la revisión final de cada diff son siempre de la sesión principal.
- **No delegues si no conviene:** cada agente empieza sin contexto. Una tarea de pocas líneas sale más barata en la sesión principal.

### Dependencias y paralelo

- Una tarea **depende** de otra si usa su contrato, su tabla o su función, o si las dos tocan el mismo archivo.
- **Primero los contratos y el esquema**, en la sesión principal; así las tareas que los usan pueden ir en paralelo.
- Las tareas sin dependencias entre sí se lanzan juntas, cada agente en su propio worktree (`isolation: "worktree"`). Al agente se le pasa: el spec, su tarea, sus archivos y sus criterios.
- **Antes de lanzar un agente en worktree, haz commit** de lo que ya está en la rama: el worktree nace de la rama principal. Dile al agente que primero haga `git merge spec/NNN-…` y que corra el comando de "Preparar un worktree" del perfil.
- **Dile lo que no va a ver por estar sin contexto:** comportamientos globales que su código toca, y que una prueba que falle fuera de sus archivos se reporta, no se arregla.
- Una tarea que depende de otra del mismo agente se le manda al mismo agente con `SendMessage`.
- **Una sola migración por spec**, hecha por una sola tarea.

### Juntar

1. Revisa el diff de cada agente contra el spec, las reglas técnicas y las reglas de dependencia de `docs/arquitectura.md`. Si algo no cumple, corrígelo o devuélvelo con lo que falta.
2. Junta los cambios en la rama del spec y corre **todas** las pruebas, lint y formato.
3. En Notas de implementación, anota qué hizo cada agente y qué se corrigió en la revisión. La tabla de **Consumo** la escriben los hooks de odd; tú llenas debajo las tareas en paralelo, las correcciones a lo delegado y las vueltas de retrabajo.

## Reglas

- Todo en el idioma del perfil.
- Un spec por rama y por PR.
- El índice (`docs/specs/LEEME.md`) siempre refleja el estado real.
