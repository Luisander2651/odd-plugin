---
name: init
description: Inicializa un proyecto para trabajar con odd - genera el perfil (.claude/odd.md), la sección de flujo de CLAUDE.md y los documentos base de docs/ (decisiones, progreso, preguntas abiertas, funcionamiento, guía técnica, seguridad, deploy, versiones, specs y fixes con índice y plantillas). Con "adoptar", en un repo que ya tiene documentos, los conserva y solo agrega lo que falta. Úsala con "/odd:init", "/odd:init adoptar" o cuando se pida preparar un repo para el flujo de specs y fixes. Nunca sobrescribe archivos.
argument-hint: '[idea del producto] [adoptar] [--copiar]'
---

# Inicializar un proyecto con odd

Las plantillas están en la carpeta `plantillas/` junto a este archivo (el directorio base de esta skill). Llevan marcas `{{ASÍ}}` que se reemplazan con los datos del proyecto. Si no puedes leer esa carpeta por permisos, pide al usuario que autorice la lectura de esa ruta (o que abra la sesión con `--add-dir <ruta del plugin>`); **no inventes las plantillas de memoria**.

- Sin argumento: **Crear** (repo sin documentos de odd).
- Con una **idea** ("quiero una API para registrar hábitos"): **Crear** y, después, **explorar** el producto (paso 5).
- `adoptar`: **Adoptar** (repo que ya tiene `docs/`, `CLAUDE.md` o skills propias).
- `--copiar`: además, copia las skills y agentes del plugin a `.claude/` del proyecto, para trabajar sin el plugin (abajo).

Si no se pasa argumento pero el repo ya tiene `docs/decisiones.md`, `docs/specs/` o skills en `.claude/skills/`, propón **Adoptar** y sigue con eso.

## Regla de oro

**Nunca sobrescribas un archivo que existe.** Si el archivo de destino existe, en Crear se salta y se informa; en Adoptar se compara y se propone qué agregarle. Antes de escribir nada, muestra la lista de archivos que vas a crear y los que vas a modificar, y espera un "sí" (con `AskUserQuestion` si la tienes: "Sí, escríbelos (Recomendado)" o "Quiero cambiar algo").

## 1. Detectar

Sin preguntar nada todavía, revisa el repo:

- **Stack y comandos:** `package.json` (scripts `test`, `lint`, `format`, `typecheck`, `dev`), `pyproject.toml`, `go.mod`, `Cargo.toml`, `composer.json`, `Gemfile`, etc. Saca los comandos reales de pruebas, lint, formato, tipos, seguridad y dev.
- **Rutas:** carpetas de migraciones (`migrations/`, `prisma/migrations`, `db/migrate`, `alembic/`…) y de contratos o tipos compartidos (`shared/`, `contracts/`, `schemas/`, `api/`…).
- **Infraestructura:** `wrangler.*`, `vercel.json`, `Dockerfile`, `fly.toml`, `.github/workflows/`, etc.
- **Rama principal:** `git symbolic-ref refs/remotes/origin/HEAD` o la rama actual.
- **Documentos existentes:** `CLAUDE.md`, `README.md`, `docs/`, `.claude/skills/`, `.claude/agents/`, `.claude/settings.json`.

## 2. Preguntar lo mínimo

Muestra en un mensaje lo que detectaste (stack, comandos, rutas) para que lo corrijan, y pregunta solo lo que no se puede detectar. **Usa `AskUserQuestion`** si la tienes (si es diferida, cárgala con `ToolSearch`, `select:AskUserQuestion`): tandas de hasta 4 preguntas, de 2 a 4 opciones cada una, tu recomendación primero con " (Recomendado)", y `multiSelect` en los dominios de riesgo alto. Lo que es texto libre (nombre, quién aprueba) va como primera opción con tu propuesta y "Other" para corregirla. Sin la herramienta, todo en un solo mensaje con preguntas numeradas. Son preguntas de **configuración**; las del producto (módulos, reglas, stack de un proyecto nuevo) las hace `odd:explorar` en el paso 5. Si el repo está vacío y hay una idea, los comandos y el stack se marcan "lo define la exploración":

1. Nombre del proyecto y qué es, en una línea.
2. Quién aprueba (specs, fixes con riesgo, publicaciones) y quién más lee los documentos sin programar.
3. Dominios de riesgo alto (propón según lo que viste: dinero, permisos, sesiones, datos personales, inventario…).
4. Idioma de documentos y commits (propón el del README o el de la conversación).
5. ¿Delegar tareas a agentes más baratos en specs grandes? (propón sí).
6. ¿De dónde se instala el plugin para este repo? (ruta local o `usuario/repositorio` de GitHub).
7. ¿Hay un diseño de referencia (Claude Design u otro)? Si ya está en el repo, di dónde lo viste; si no, pregunta si lo van a traer.
8. ¿Cómo se publica a producción: **manual** (comandos desde el equipo) o **Action por tag** (subir `vX.Y.Z` dispara un workflow)? Recomienda Action por tag si el repo está en GitHub. Se vale "por decidir": lo decide el spec de Publicación.
9. ¿Quieres ver el **costo en USD** en las tablas de consumo (`docs/consumo.md` y la sección Consumo de cada spec)? Recomienda sí. Sin precios, las tablas muestran solo tokens y minutos.

Si el usuario dice "usa lo que detectaste", llena lo que falte con "—" y sigue.

## 3. Crear

Con las respuestas, arma cada archivo desde su plantilla:

| Plantilla                        | Destino                          |
| -------------------------------- | -------------------------------- |
| `odd.md`                         | `.claude/odd.md`                 |
| `claude-seccion.md`              | `CLAUDE.md`                      |
| `settings.json`                  | `.claude/settings.json`          |
| `docs/decisiones.md`             | `docs/decisiones.md`             |
| `docs/progreso.md`               | `docs/progreso.md`               |
| `docs/preguntas-abiertas.md`     | `docs/preguntas-abiertas.md`     |
| `docs/funcionamiento.md`         | `docs/funcionamiento.md`         |
| `docs/guia-tecnica.md`           | `docs/guia-tecnica.md`           |
| `docs/arquitectura.md`           | `docs/arquitectura.md`           |
| `docs/seguridad.md`              | `docs/seguridad.md`              |
| `docs/deploy.md`                 | `docs/deploy.md`                 |
| `docs/versiones.md`              | `docs/versiones.md`              |
| `docs/specs/*`                   | `docs/specs/` (LEEME, plantilla, plantilla-mini) |
| `docs/fixes/*`                   | `docs/fixes/` (LEEME, plantilla, tarjeta) |
| `diseno/LEEME.md`                | `diseno/LEEME.md` (solo si hay o habrá diseño) |
| `../../scripts/odd-precios.ejemplo.json` | `.claude/odd-precios.json` (solo si la respuesta 9 es sí) |

Al llenar:

- Reemplaza todas las marcas `{{…}}`. Si un dato no se sabe, pon "—". Pon las fechas de hoy (`AAAA-MM-DD`) en la decisión 001, el progreso y "Última revisión" de seguridad.
- **`{{REGLAS_TECNICAS_LISTA}}`** en `CLAUDE.md`: una viñeta por regla técnica que dio el usuario o que se ve en el código; si no hay, deja una viñeta "— (por definir)".
- **`{{STACK}}`** en la guía técnica: lo detectado, en una lista corta.
- **`{{MODO_DESPLIEGUE}}`** en el perfil: la respuesta 8. En `docs/deploy.md`, si es Action por tag, el paso 3 dice "subir la tag dispara el workflow; nunca se publica a producción desde el equipo"; si es manual, deja los comandos del proveedor; si es "por decidir", anótalo y no inventes pasos.
- **`docs/seguridad.md`:** propón una lista inicial de 6 a 12 amenazas según el stack y los dominios de riesgo alto, con el formato del comentario de la plantilla (riesgo, se exige, se prueba) y su referencia de OWASP Top 10 y ASVS **sin inventar números de versión**: si no estás seguro de la edición vigente, pon "—" y sugiere `/odd:seguridad actualizar`. En `{{HERRAMIENTAS}}`, las que ya hay en el repo (por ejemplo `npm audit`, Semgrep, Dependabot) o una fila "— (ninguna todavía)".
- **`.claude/settings.json`:** reemplaza la cadena `"{{FUENTE_MARKETPLACE}}"` (con sus comillas) por el objeto `{"source": "directory", "path": "<ruta>"}` para una ruta local o `{"source": "github", "repo": "<usuario/repo>"}` para GitHub. Si el archivo ya existe, **no lo reemplaces**: agrega las llaves `extraKnownMarketplaces` y `enabledPlugins` sin tocar las demás, y muestra el diff.
- **Diseño:**
  - **Hay diseño en el repo:** llena la sección "Diseño" del perfil y `diseno/LEEME.md` con lo que encuentres (carpeta, archivo principal, fuente si aparece). Si es HTML, agrega a `.claude/launch.json` una configuración `"diseno"` que lo sirva (por ejemplo `npx -y serve <carpeta> -l <puerto libre>`), sin tocar las que ya existan, y pon en "Cómo verlo" que se abre con esa configuración. Agrega en `docs/decisiones.md` la decisión 002: "El diseño es la referencia de pantallas; si choca con una decisión, manda la decisión, y apartarse de él es un cambio al diseño". Sugiere `/odd:diseno importar` si la lógica embebida necesita una copia legible.
  - **Lo van a traer después:** crea solo `diseno/LEEME.md`, deja la sección del perfil en "—" y di que se importa con `/odd:diseno importar`.
  - **No hay diseño:** no crees `diseno/` y deja la sección del perfil en "—".
- **`.claude/odd-precios.json`** (respuesta 9 sí): toma la estructura del ejemplo del plugin y pon los precios **vigentes** en USD por millón de tokens de cada familia de modelos que se use (entrada, escritura de caché, lectura de caché y salida):
  - sácalos de la página oficial de precios de Anthropic (usa tu herramienta para leer páginas web si la tienes) o de la documentación de precios que tengas cargada en la sesión;
  - pon `"_fecha": "AAAA-MM-DD"` (hoy) y `"_fuente": "<de dónde salieron>"`; borra `_nota`;
  - **nunca los inventes ni los pongas de memoria sin verificarlos:** si no puedes confirmarlos, crea el archivo con los precios en 0, dilo en el informe y pide al usuario que los llene;
  - si el archivo ya existe, no lo reemplaces: di la fecha que tiene y ofrece actualizarlo.
- **`CLAUDE.md` existente:** no lo reemplaces. Propón agregar solo las secciones que falten ("Cómo se trabaja (plugin odd)" sobre todo) y muestra el texto antes.

Después:

1. Escribe los archivos aprobados.
2. Revisa que no quede ninguna marca `{{` en lo escrito (`Grep`).
3. Si el repo usa un formateador sobre Markdown (Prettier, por ejemplo), córrelo sobre los archivos nuevos.
4. Informa: archivos creados, archivos que se saltaron por existir, y qué falta llenar a mano (`funcionamiento.md`, `guia-tecnica.md`, `arquitectura.md`, los pasos de `deploy.md`). Si no hay CI ni modo de despliegue decidido, dilo: el mapa propondrá sus specs. No hagas commit salvo que lo pidan.
5. **Explorar o mapa:**
   - Si hubo una **idea** (en el argumento o en la conversación) y `docs/funcionamiento.md` quedó como esqueleto, sigue **en el mismo turno** con la skill `odd:explorar` sobre esa idea. Ella entrevista, llena `funcionamiento.md`, `guia-tecnica.md`, `arquitectura.md`, decisiones, preguntas abiertas y seguridad, y termina con el mapa. Las preguntas de producto son de `explorar`; aquí solo se hicieron las de configuración.
   - Si no hubo idea y `funcionamiento.md` sigue vacío, ofrece `/odd:explorar <idea>` para definir el producto.
   - Si `funcionamiento.md` ya describe módulos o pantallas, ofrece `/odd:spec mapa`: todos los specs por fase como **Por redactar**, y **Bloqueado** los que dependen de una pregunta abierta.

## 4. Adoptar

Para un repo que ya trabaja con documentos propios (por ejemplo, un repo que ya tenía skills `spec`, `fix`, `seguridad` y `publicar`):

1. **Lee** `CLAUDE.md`, el índice y la plantilla de `docs/specs/` y `docs/fixes/`, `docs/seguridad.md`, `docs/deploy.md` y las skills de `.claude/skills/`.
2. **Arma el perfil desde lo que ya existe** (lo propio de cada skill local que no tenga lugar en el perfil va en "Reglas adicionales por skill"): quién aprueba, quién lee, comandos, dominios de riesgo alto (de la tabla de riesgo de su skill de spec o de su lista de amenazas), contratos, migraciones, base remota y su respaldo, reglas técnicas de `CLAUDE.md`, qué rompe la compatibilidad (de su `deploy.md`). Lo que no encuentres, pregúntalo en un solo mensaje.
3. **Compara documento por documento** y propón solo lo que falta, sin reescribir lo que hay:
   - `docs/specs/plantilla-mini.md` y `docs/fixes/tarjeta.md` si no existen;
   - en los índices `LEEME.md`, una columna "Tamaño" o "Formato" y la explicación de los dos tamaños (las filas existentes quedan como L o completo);
   - en el índice de specs, las columnas "Depende de" y "Preguntas" si no las tiene (llénalas desde las notas de cada fila), y en `preguntas-abiertas.md`, "Bloquea" y "Afecta con supuesto". **Si el índice está vacío o solo tiene lo redactado**, ofrece `/odd:spec mapa`;
   - en `CLAUDE.md`, la sección de carriles y `/odd:cambio`;
   - si no existe `.claude/odd-precios.json`, haz la pregunta 9 (costo en USD) y, si dice que sí, créalo como en el paso 3;
   - documentos que falten por completo (por ejemplo `versiones.md`, `preguntas-abiertas.md` o `arquitectura.md`). **`arquitectura.md`** no se crea vacío en un repo con código: se arma desde lo que hay (carpetas, la estructura de `guia-tecnica.md`, decisiones de arquitectura, servicios externos que aparecen en el código y la configuración), y lo que no se pueda deducir se marca "por confirmar";
   - **diseño:** si ya hay una carpeta de diseño (por ejemplo `diseno/` con su LEEME) o reglas del prototipo en `CLAUDE.md`, llena la sección "Diseño" del perfil desde ahí y conserva su LEEME; agrega solo la tabla "Copias" si no la tiene.
4. **Skills locales que duplican las del plugin** (`.claude/skills/spec`, `fix`, `seguridad`, `publicar`, y agentes `implementador`/`auxiliar`): compáralas con las del plugin y lista lo que tengan de propio que el perfil todavía no recoja. Propón moverlo al perfil o a `docs/` y, **solo con un sí explícito**, quitar las copias locales. Mientras convivan, las locales se llaman `/spec` y las del plugin `/odd:spec`.
5. Muestra la lista de cambios, espera el "sí", escríbelos y anota en `docs/decisiones.md` (con el siguiente número libre) que el proyecto adopta odd y qué cambió. Una entrada en `docs/progreso.md`.

## `--copiar`

Para trabajar sin instalar el plugin: además de lo anterior, copia `skills/cambio`, `skills/spec`, `skills/fix`, `skills/seguridad`, `skills/publicar` (sin `init`) a `.claude/skills/` y `agents/` a `.claude/agents/` del proyecto, desde la carpeta del plugin (dos niveles arriba de este archivo). En las copias, cambia las menciones `odd:cambio`, `odd:spec`, etc. por `cambio`, `spec`, etc., y `odd:implementador`/`odd:auxiliar` por `implementador`/`auxiliar`, porque fuera del plugin no llevan prefijo. No escribas `.claude/settings.json` del marketplace. Avisa que las copias ya no se actualizan solas.

## Reglas

- Todo en el idioma que elija el usuario.
- Nada de secretos, cuentas ni IDs reales en las plantillas genéricas; solo en el perfil del proyecto y si el usuario los da.
- No hagas commit, push ni PR salvo que se pida.
- **Consumo:** Al terminar todo el flujo (después del mapa, si lo hubo), cierra el registro de consumo del comando: `node "<carpeta del plugin>/scripts/consumo.ts" --cerrar` (la carpeta del plugin está dos niveles arriba de este archivo), desde la carpeta del proyecto. Deja la tabla final en `docs/consumo.md`. Si no se puede correr, no pasa nada: el registro se cierra solo al empezar otro comando de odd o al terminar la sesión. Si `init` sigue con `explorar`, ciérralo solo al final de `explorar`.
