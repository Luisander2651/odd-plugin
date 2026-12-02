# odd: flujo de trabajo con documentos para Claude Code

Plugin de Claude Code que generaliza el flujo probado en el POS Mia Catt:

- specs aprobados antes de programar;
- fixes con causa y prueba de regresión;
- revisión de seguridad antes de cada PR;
- publicación con semver.

Agrega un **carril ligero**, para que no todo cambio pase por un spec completo, y un **mapa de specs** que muestra desde el principio todo lo que falta construir y qué está bloqueado.

## Instalación

Desde Claude Code:

```
/plugin marketplace add E:\odd-harness
/plugin install odd@odd-harness
```

Si el plugin está en GitHub, cambia la ruta por `usuario/odd-harness`.

`/odd:init` deja en el `.claude/settings.json` del proyecto el marketplace y el plugin habilitado. Así, quien abra el repo recibe la invitación a instalarlo.

## Comandos

| Comando             | Qué hace                                                                                                       |
| ------------------- | -------------------------------------------------------------------------------------------------------------- |
| `/odd:init`         | Genera el perfil, la sección de `CLAUDE.md` y los documentos base de `docs/`. Con `adoptar`, en un repo que ya tiene documentos |
| `/odd:explorar <idea>` | Convierte una idea en `funcionamiento.md` por módulo, stack, arquitectura (componentes, capas, flujos e integraciones), decisiones, preguntas abiertas y amenazas del dominio, con rondas cortas de preguntas; termina con el mapa. Con un módulo, solo profundiza ese |
| `/odd:cambio <qué>` | Puerta de entrada: clasifica el cambio por tamaño y lo manda a su carril                                       |
| `/odd:spec`         | Mini-spec (M) o spec completo (L). Con `mapa`, arma o revisa el índice completo de specs por fase              |
| `/odd:fix`          | Tarjeta de fix (S) o fix completo                                                                              |
| `/odd:seguridad`    | Revisa la rama contra `docs/seguridad.md`. Con `actualizar`, pone al día la lista con OWASP y los avisos de las dependencias |
| `/odd:publicar`     | Versión, notas y publicación según `docs/deploy.md`. Con `revertir`, la vuelta atrás                           |
| `/odd:diseno`       | `importar` trae el diseño de referencia (Claude Design u otro) a `diseno/`; `actualizar` dice qué cambió en una copia nueva |

Agentes que usa `spec` en los specs grandes: `odd:implementador` (riesgo medio) y `odd:auxiliar` (riesgo bajo).

### Frases que activan cada skill

No hace falta escribir el comando: las skills se activan con lo que pides.

| Skill       | Ejemplos                                                                              |
| ----------- | ------------------------------------------------------------------------------------- |
| `init`      | "prepara este repo para trabajar con specs", "inicializa odd"                         |
| `explorar`  | "quiero una API para registrar hábitos", "explora el módulo de recordatorios", "quiero agregar pagos, ayúdame a definirlo" |
| `cambio`    | "arregla…", "agrega…", "cambia…", "hay un bug en…"                                   |
| `spec`      | "redacta el spec 005", "¿en qué va el 003?", "¿qué specs faltan?", "¿qué está bloqueado?" |
| `fix`       | "/odd:fix 002", "¿en qué va el fix de los acentos?"                                   |
| `seguridad` | "revisa la seguridad", "¿esto es seguro?"                                             |
| `publicar`  | "saca la versión", "publica a producción", "¿qué entra en la siguiente versión?", "revierte la publicación" |
| `diseno`    | "ya tengo el diseño", "pegué el diseño nuevo", "¿qué cambió en el diseño?"            |

## Flujo típico

1. **Arranque:** `/odd:init <idea>` en un repo nuevo, o `/odd:init adoptar` si el repo ya tiene documentos. Detecta stack, comandos y rutas, te hace pocas preguntas de configuración y genera los documentos base.
   - Con una idea, sigue solo con `/odd:explorar`: de 2 a 4 rondas de hasta 5 preguntas, que en Claude Code aparecen como **tandas de opciones para seleccionar** (selección simple o múltiple, la recomendada primero y "Other" para escribir otra cosa o "no sé"). Sin esa herramienta, por ejemplo con `claude -p`, las hace en texto y puedes contestar "1a, 2b, 3 lo que recomiendes". Llena `funcionamiento.md`, `guia-tecnica.md`, `arquitectura.md`, decisiones, preguntas abiertas y seguridad, y te muestra un resumen antes de escribir. Lo que no contestes queda como pregunta abierta con su supuesto; nada se inventa en silencio.
2. **Diseño** (si hay): exportas o pegas el diseño de Claude Design y corres `/odd:diseno importar <ruta>`.
3. **Mapa:** al final de la exploración (o con `/odd:spec mapa` si llenaste `funcionamiento.md` a mano) se proponen todos los specs por fase y se marca cuáles bloquea una pregunta abierta. Un módulo nuevo más adelante se define con `/odd:explorar <módulo>`.
4. **Trabajo diario:** cada cosa entra por `/odd:cambio <qué>`. Te dice en una línea por qué carril va y sigue (abajo).
5. **Antes del PR** de un spec, o de un fix que toque riesgo alto: `/odd:seguridad`. Un hallazgo crítico o alto bloquea el PR.
6. **Publicar:** `/odd:publicar`. Junta los specs y fixes terminados, propone la versión y espera tu confirmación antes de crear la tag.

### Arquitectura

`docs/arquitectura.md` describe cómo se reparte el sistema:

1. vista general con diagrama de contexto;
2. componentes: qué hace cada uno, dónde vive, qué datos posee y qué módulos cubre;
3. capas y **reglas de dependencia numeradas** (`A-1`, `A-2`…), escritas para revisarse en un diff;
4. flujos principales con diagrama de secuencia;
5. integraciones, con su cuota y qué pasa si fallan;
6. despliegue de cada componente.

Los diagramas van en Mermaid, así que se leen en GitHub y se editan como texto.

- **Quién la llena:** `/odd:explorar` en un proyecto nuevo; `/odd:init adoptar` la arma desde el código y la guía técnica en un repo existente, y marca "por confirmar" lo que no puede deducir.
- **Quién la respeta:** cada spec dice qué componentes toca (sección "Arquitectura"). Antes del PR, `spec` revisa el diff contra las reglas `A-n` y anota el resultado en el PR. El agente `implementador` las sigue y se detiene si su tarea exige romper una. Un fix no puede mover un límite.
- **Cuándo cambia:** agregar un componente o una integración, mover un límite o romper una regla de dependencia es como mínimo M, lleva su decisión y actualiza `arquitectura.md` en el mismo PR. Código que viola una regla ya escrita es un fix.
- `guia-tecnica.md` se queda con el stack, las carpetas, las reglas técnicas y el modelo de datos.

### Seguridad y despliegue: quién decide qué

- **`/odd:seguridad` no genera workflows.** Es la revisión de Claude antes de cada PR: el diff contra las amenazas de `docs/seguridad.md`, lo que ningún escáner ve (permisos, valores que calcula el servidor, auditoría) y las herramientas del campo "Seguridad automática" del perfil. El workflow de CI lo construye el spec de **CI de calidad y seguridad**, como cualquier otro spec.
- **`/odd:publicar` no decide cómo se despliega.** Sigue el campo "Publicación" del perfil (**manual** o **Action por tag**) y los pasos de `docs/deploy.md`. El workflow de despliegue, los entornos y los secretos los construye el spec de **Publicación**. Si el modo está "por decidir", `publicar` se detiene.

### Los carriles

| Carril | Qué entra                                                                                | Documento                           | Aprobación                          |
| ------ | ---------------------------------------------------------------------------------------- | ----------------------------------- | ----------------------------------- |
| **XS** | Texto, formato, documentación, un typo                                                   | Ninguno; una línea en `progreso.md` | No                                  |
| **S**  | Error contra una regla escrita, hasta 3 archivos, sin contratos, migraciones ni riesgo alto | Tarjeta de fix (unas 15 líneas)     | No, salvo dos soluciones razonables |
| **S+** | Error que toca riesgo alto, contratos, migraciones o datos ya guardados mal               | Fix completo                        | Sí                                  |
| **M**  | Funcionalidad chica o cambio de regla acotado (hasta 6 criterios, un módulo)              | Mini-spec                           | Sí, en un mensaje                   |
| **L**  | Funcionalidad grande, varios módulos o funcionalidad nueva en riesgo alto                 | Spec completo con plan de tareas    | Sí                                  |

Ante la duda se sube un carril. Si un cambio crece mientras se trabaja, se reclasifica y se avisa. Si no estás de acuerdo con el carril, dilo ("hazlo como spec").

Ejemplos:

- **XS:** "corrige la falta de ortografía del botón Guardar". Rama `cambio/…`, commit y una línea en el progreso.
- **S:** "el buscador no encuentra 'rodillo' si lo escribo con acento". Tarjeta en `docs/fixes/`, primero la prueba que falla y luego el arreglo, en un solo PR.
- **S+:** "el total del cobro sale mal con descuentos". Toca dinero, así que es fix completo: diagnóstico, tu aprobación y después la corrección.
- **M:** "agrega un filtro por marca al catálogo". Mini-spec con 3 a 6 criterios; lo apruebas en un mensaje y se programa.
- **L:** "el agente que lee notas de compra y propone precios". Spec completo, con datos, API, seguridad y plan de tareas por riesgo.

## El mapa de specs y las preguntas abiertas

`docs/specs/LEEME.md` es el mapa de **todo** lo que falta construir, una tabla por fase. Un spec aparece ahí como **Por redactar** desde el principio, aunque se redacte justo antes de programarlo.

`docs/preguntas-abiertas.md` se cruza con ese índice:

- **Bloquea:** el spec no se puede redactar sin la respuesta (por ejemplo, falta definir la tabla que crea). Queda en **Bloqueado** y en el índice la pregunta va en negritas.
- **Afecta con supuesto:** el spec se redacta con el supuesto anotado; si la respuesta es otra, se revisa.

Al responder una pregunta, `spec` registra la decisión, mueve la pregunta a "Respondidas" y pasa a **Por redactar** los specs que bloqueaba. Los specs que afectaba con un supuesto distinto se revisan.

`/odd:spec mapa` se corre al arrancar y cada vez que `funcionamiento.md` crece. Siempre espera tu visto bueno antes de escribir.

**El número no decide el orden.** Un spec nuevo toma el siguiente número libre, pero va en la fase y la posición donde se necesita, aunque quede antes de números menores (por ejemplo, el 015 justo después del 001). La posición en el índice es el orden de construcción, y nunca se renumera.

**Specs de base:** si el proyecto no los tiene, `mapa` propone en la Fase 0, después del esqueleto, un spec de **CI de calidad y seguridad** (workflow por PR con pruebas, lint, formato, tipos y escáner, más Dependabot) y uno de **Publicación** (entornos, modo de despliegue, versión y secretos).

## Estados

**Specs**

| Estado       | Qué hace `spec`                                                   |
| ------------ | ----------------------------------------------------------------- |
| Por redactar | Lo redacta con su plantilla (mini o completa)                     |
| Borrador     | Te presenta el resumen y espera tu aprobación                     |
| Aprobado     | Crea la rama `spec/NNN-…` y lo implementa con una prueba por criterio |
| En progreso  | Continúa donde se quedó                                           |
| Terminado    | Solo informa (cambia a Terminado cuando se fusiona el PR)         |
| Bloqueado    | Dice qué pregunta lo bloquea; no lo redacta                       |

**Fixes**

| Estado        | Qué hace `fix`                                                            |
| ------------- | ------------------------------------------------------------------------- |
| Reportado     | Reproduce el error con una prueba que falla y busca la causa              |
| Diagnosticado | Solo en fix completo: te presenta causa y solución y espera              |
| Aprobado      | Corrige en la rama `fix/NNN-…`: primero el commit de la prueba, luego el arreglo |
| En progreso   | Continúa                                                                  |
| Terminado     | Solo informa                                                              |
| Convertido    | El arreglo exigía cambiar una regla: dice a qué spec pasó                |

La tarjeta (S) va directo de Reportado a En progreso. Un fix siempre es PARCHE y no crea la tag: eso lo hace `publicar`.

## Lo que genera `init`

```
.claude/odd.md            perfil del proyecto
.claude/settings.json     marketplace y plugin habilitado
CLAUDE.md                 con quién trabajas, sesiones, carriles, reglas técnicas
docs/decisiones.md        decisiones numeradas (hacen el papel de los ADR)
docs/progreso.md          qué se hizo y qué sigue en cada sesión
docs/preguntas-abiertas.md
docs/funcionamiento.md    qué hace el sistema
docs/guia-tecnica.md      stack, carpetas, reglas técnicas, modelo de datos
docs/arquitectura.md      componentes, capas y reglas A-n, flujos en Mermaid, integraciones
docs/seguridad.md         amenazas S-NN según el stack, herramientas, riesgos aceptados
docs/deploy.md            entornos, semver, migraciones compatibles, pasos
docs/versiones.md         notas de cada versión
docs/consumo.md           lo escriben los hooks: costo de cada comando de odd
docs/specs/               LEEME (mapa), plantilla, plantilla-mini
docs/fixes/               LEEME (índice), plantilla, tarjeta
diseno/LEEME.md           solo si hay o habrá diseño
```

Nunca sobrescribe un archivo que existe: en un `CLAUDE.md` o un `settings.json` que ya existen, agrega solo lo que falta y te muestra el cambio. Antes de escribir te enseña la lista de archivos y espera tu "sí".

### Permisos al correr `init`

Claude Code te va a pedir dos permisos:

- **Leer la carpeta del plugin**, donde están las plantillas. Sin ese permiso, `init` se detiene en vez de inventar las plantillas. Si corres Claude sin preguntas (por ejemplo `claude -p`), agrega `--add-dir <ruta del plugin>`.
- **Escribir en `.claude/`** (`odd.md`, `settings.json`, `launch.json` y, si quieres costos, `odd-precios.json`). Claude Code protege esa carpeta, así que lo pide aparte.

Las preguntas de `init` y de `explorar` aparecen como tandas de opciones para seleccionar (hasta 4 preguntas por tanda, la recomendada primero, opción múltiple donde aplica y "Other" para escribir). Sin esa herramienta, por ejemplo con `claude -p`, las hace en texto.

## Consumo y costos

El plugin trae **hooks en TypeScript** (`hooks/hooks.json` → `scripts/consumo-hook.ts`) que miden solos lo que cuesta cada parte del trabajo. Leen los historiales de Claude Code de tu computadora (`~/.claude/projects/…`) y no mandan nada a ningún lado. No hay que correr nada.

| Qué se mide                                   | Dónde queda                                     |
| --------------------------------------------- | ----------------------------------------------- |
| Cada comando de odd: `init` (con su exploración y su mapa), `explorar`, `spec mapa`, `diseno`, `publicar`… | Una tabla por comando en `docs/consumo.md`      |
| El trabajo en una rama `spec/…` o `fix/…`     | La sección **Consumo** de ese spec o fix        |

Cada tabla trae, por modelo y por quién (sesión principal o cada agente): respuestas, tokens de entrada, lectura de caché, salida y minutos activos. Si existe `.claude/odd-precios.json`, agrega el **costo estimado en USD** y el total.

**Cómo sabe qué es cada comando:**

- Empieza cuando escribes `/odd:<comando>`, o cuando Claude activa una skill de odd sin que la escribas.
- Lo que una skill llama por dentro cuenta en el mismo comando: `init` que sigue con `explorar` y el mapa es **un solo registro**, igual con un brief completo que con la entrevista.
- Se actualiza al terminar cada respuesta y se cierra al empezar otro comando de odd, al terminar la sesión o cuando la skill corre `--cerrar` al final. Si reanudas la sesión (`claude --resume`), sigue contando el mismo comando.
- La rama se toma de los historiales: todas las sesiones de esta computadora con esa rama, más sus agentes.

**Costos:** `/odd:init` pregunta si quieres ver el costo en USD. Si dices que sí, crea `.claude/odd-precios.json` con los precios vigentes (USD por millón de tokens, por modelo o prefijo), con la fecha y la fuente de donde los tomó; si no puede verificarlos, los deja en 0 y te avisa. En un proyecto que ya existe, `/odd:init adoptar` hace la misma pregunta. El plugin no trae precios fijos para no dejar unos viejos; el total de cada tabla dice de qué fecha son.

**A mano**, desde la carpeta del proyecto:

```
node "<carpeta del plugin>/scripts/consumo.ts" --rama spec/005-ajustes
node "<carpeta del plugin>/scripts/consumo.ts" --desde 2026-12-01T15:00:00Z --hasta 2026-12-01T18:00:00Z
node "<carpeta del plugin>/scripts/consumo.ts" --cerrar
node "<carpeta del plugin>/scripts/consumo.ts" --guardar explorar --sesion <id> --desde <ISO> --hasta <ISO>
```

`--guardar` sirve para un comando que corriste antes de tener los hooks: escribe su tabla en `docs/consumo.md`. El id de la sesión es el nombre del `.jsonl` en `~/.claude/projects/<proyecto>/`; también puedes pedirle a Claude, en tu sesión, que lo busque y lo corra.

**¿Gasta tokens?** El hook no: es un proceso de Node que no llama al modelo ni imprime nada en la conversación. Hay dos gastos chicos e indirectos: `--cerrar` al final de `init` y `explorar` es un comando que corre Claude (unos cientos de tokens, una vez), y en una rama de spec o fix, si Claude ya leyó ese documento en la sesión, Claude Code le avisa que la sección Consumo cambió después de cada respuesta.

Requiere **Node 22.18 o más nuevo** (corre TypeScript sin compilar). Las pruebas: `node --test scripts/`. Solo cuenta las sesiones de la computadora donde se corre: si un spec se trabajó en dos, cada una agrega su tabla.

## Personalizar sin tocar el plugin

Todo lo propio del proyecto vive en `.claude/odd.md`. Las skills lo leen antes de cada paso; el plugin no se edita por proyecto.

| Sección del perfil             | Para qué                                                                                     |
| ------------------------------ | -------------------------------------------------------------------------------------------- |
| Proyecto, Personas             | Nombre, idioma, quién aprueba y quién lee los documentos                                     |
| Comandos                       | Pruebas, lint, formato, tipos, seguridad y dev                                               |
| Documentos, Diseño             | Qué leer (incluida la arquitectura) y dónde está la referencia de pantallas                  |
| Riesgo                         | Dominios de riesgo alto, contratos, migraciones, base remota y su respaldo, reglas técnicas  |
| Carriles                       | Límites de S, M y L; se ajustan con el uso                                                   |
| Modelos y delegación           | Si se delega en specs grandes y cómo preparar un worktree                                    |
| Ramas y versiones              | Rama principal y qué rompe la compatibilidad                                                 |
| Consumo                        | Dónde queda y cómo activar el costo estimado                                                 |
| **Reglas adicionales por skill** | Lo que no cabe arriba, una subsección por skill. Si choca con la skill, manda el perfil   |

**Idioma:** el perfil dice en qué idioma van documentos, código, commits y PR. Puede ser otro que el español (por ejemplo, inglés). Las rutas (`docs/decisiones.md`, `docs/specs/LEEME.md`…) y los nombres de las secciones del perfil se quedan en español, porque las skills los buscan así.

## Actualizar el plugin

- **Desde una ruta local:** los cambios en la carpeta del plugin se ven al abrir una sesión nueva. Si no aparecen, corre `/plugin marketplace update odd-harness`.
- **Desde GitHub:** sube el cambio y corre `/plugin marketplace update odd-harness` en cada equipo.
- **Proyectos que ya lo usan:** las skills nuevas aplican de inmediato, porque leen el perfil en cada paso. Las plantillas nuevas **no** cambian los documentos ya generados. Para traer lo nuevo (por ejemplo, las columnas del mapa), corre `/odd:init adoptar`: compara y propone solo lo que falta.
- Sube `version` en `.claude-plugin/plugin.json` cuando cambie algo que los proyectos deban notar.

### Convivir con skills locales

Si el repo ya tenía sus propias skills (`.claude/skills/spec`, `fix`…), conviven con las del plugin: las locales se llaman `/spec` y las del plugin `/odd:spec`. `adoptar` pasa al perfil lo que las locales tengan de propio y solo las quita si le dices que sí.

### `--copiar`

`/odd:init --copiar` copia las skills y agentes al `.claude/` del proyecto, sin el prefijo `odd:`, para trabajar sin instalar el plugin. Esas copias ya no se actualizan solas.

## Solución de problemas

| Síntoma                                                | Qué hacer                                                                                                     |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| "El proyecto no está inicializado" / no encuentra el perfil | Falta `.claude/odd.md`. Corre `/odd:init` (o `adoptar`) y acepta el permiso de escritura en `.claude/`   |
| `init` se detuvo por permisos                          | No pudo leer las plantillas: acepta la lectura de la carpeta del plugin, o abre la sesión con `--add-dir <ruta del plugin>` |
| Quedó una marca `{{…}}` sin llenar                      | `init` las revisa al final; si se escapó una, pídele "llena las marcas pendientes" o reemplázala a mano. En el perfil, un dato que no se sabe va como "—" |
| `settings.json` no es JSON válido                      | La marca de la plantilla va entre comillas (`"{{FUENTE_MARKETPLACE}}"`). Si un formateador la cambió, regrésala así |
| Los comandos `/odd:*` no aparecen                      | Revisa que el plugin esté instalado y habilitado (`/plugin`) y abre una sesión nueva                          |
| El carril no te convence                               | Dilo en la conversación ("hazlo como spec"). Si pasa seguido con el mismo tipo de cambio, ajusta "Carriles" en el perfil |

## Desarrollo del plugin

- **Pruebas** del consumo: `node --test scripts/`.
- **Formato:** Prettier con `.prettierrc.json` (comillas simples, 120 columnas, LF) para `.ts` y `.json`: `npx prettier --write "scripts/**/*.ts" "**/*.json"`.
- **Validar** el plugin: `claude plugin validate .`.
- **Saltos de línea:** `.gitattributes` deja LF en todos los equipos.
- Al cambiar algo que los proyectos deban notar, sube `version` en `.claude-plugin/plugin.json`, anótalo en "Versiones" y crea la tag `vX.Y.Z`.

## Versiones

### 0.2.0

- **Consumo y costos con hooks en TypeScript:** cada comando de odd queda en `docs/consumo.md` y cada rama de spec o fix en su sección Consumo. Costo en USD opcional con `.claude/odd-precios.json`, que `init` ofrece crear con precios vigentes y su fecha. `--guardar` para registrar comandos de antes de los hooks.
- **Preguntas con opciones para seleccionar** en `explorar`, `init` y el mapa de specs, en tandas.
- Plantillas de spec y fix con sección Consumo.
- Prettier para el código del plugin.

### 0.1.0

- Skills `init` (crear, adoptar, `--copiar`), `explorar`, `cambio`, `spec` (con mapa), `fix`, `seguridad`, `publicar` y `diseno`; agentes `implementador` y `auxiliar`.
- Carriles XS, S, M y L; mapa de specs con preguntas que bloquean; arquitectura con reglas de dependencia; CI y Publicación en la Fase 0; modo de despliegue en el perfil.

## Estructura del plugin

```
.claude-plugin/           plugin.json y marketplace.json
skills/                   init, explorar, cambio, spec, fix, seguridad, publicar, diseno
skills/init/plantillas/   documentos base que copia init
hooks/hooks.json          hooks de consumo (UserPromptSubmit, PostToolUse, Stop, SessionEnd)
scripts/                  consumo.ts (librería y CLI), consumo-hook.ts, pruebas y odd-precios.ejemplo.json
.prettierrc.json          formato del código del plugin
agents/                   implementador, auxiliar
```
