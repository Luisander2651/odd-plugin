---
name: publicar
description: Publica una versión a producción en un proyecto con odd, siguiendo docs/deploy.md - revisiones, número de versión semver, notas en docs/versiones.md, respaldo, migraciones y tag; con "revertir", la vuelta atrás. Úsala cuando se pida publicar, sacar una versión, hacer release o deploy a producción, crear la tag, revertir o saber qué falta por publicar ("/odd:publicar", "saca la versión", "¿qué entra en la siguiente versión?").
argument-hint: '[revertir]'
---

# Publicar a producción

Antes de cualquier paso, lee:

- `.claude/odd.md` (el perfil): quién aprueba, comandos, base remota, qué rompe la compatibilidad, rutas de contratos y migraciones, rama principal e idioma. Sigue también su subsección en "Reglas adicionales por skill". Si no existe, sugiere `/odd:init` y detente.
- `docs/deploy.md` **entero**. Manda sobre esta skill: los pasos propios del proyecto (proveedor, comandos, Actions, secretos, primera publicación) están ahí. Si `deploy.md` no tiene "Pasos para publicar a producción", detente y propón llenarlo con el aprobador antes de publicar.

**Modo de despliegue:** el campo "Publicación" del perfil dice si es **manual** o **Action por tag**.

- **Action por tag:** la tag es lo que publica. Esta skill nunca corre el despliegue a producción desde el equipo; sube la tag (con confirmación) y sigue el workflow.
- **Manual:** los comandos de despliegue de `docs/deploy.md` se corren desde el equipo, **cada uno con confirmación del aprobador**, después de la tag.
- **Por decidir** o vacío: detente. Propón decidirlo (y, si es Action, el spec de Publicación con `/odd:cambio`) antes de publicar.

Sin argumento: **Publicar**. Con `revertir`: sección "Revertir" de `docs/deploy.md`, paso por paso y con confirmación de cada comando.

## En qué paso va

- No hay rama `publicar/vX.Y.Z` → paso 1.
- Hay PR de `publicar/vX.Y.Z` abierto → esperar a que se fusione.
- El PR está fusionado y no existe la tag → pasos 3 a 5.
- La tag existe → seguimiento y verificación (pasos 6 y 7).

## Publicar

1. **Revisiones** ("Antes de publicar" de `docs/deploy.md`):
   - rama principal al día y árbol limpio;
   - si hay entorno de pruebas, lo último ya está publicado ahí; pregunta al aprobador si ya lo revisó;
   - pruebas, lint, formato del perfil y `odd:seguridad` sin hallazgos críticos o altos;
   - migraciones nuevas desde la última tag (`git diff --name-only <última tag>..HEAD -- <ruta de migraciones>`): léelas y revisa que sean **compatibles hacia atrás**. Si alguna no lo es, detente y explica por qué.
2. **Versión y notas:**
   - última tag: `git describe --tags --abbrev=0` (si no hay, la primera es `0.1.0`);
   - qué entra: PR fusionados desde la tag, specs que pasaron a **Terminado** y fixes **Terminado** sin "Publicado en" en `docs/fixes/LEEME.md`;
   - propón el número según la tabla de `docs/deploy.md` y explica por qué. Sube el MAYOR (en `0.x`, el MENOR) si algo de "Qué rompe la compatibilidad" del perfil cambió. Si solo entran fixes, PARCHE; si entra algún spec, manda el spec;
   - escribe la versión arriba en `docs/versiones.md`, en palabras de quien usa el sistema; los fixes van en "Corregido" con su número, y en el mismo commit llena "Publicado en" del fix y del índice;
   - **detente y espera a que el aprobador confirme el número y las notas;**
   - rama `publicar/vX.Y.Z`, commit "Versión X.Y.Z", push y PR. El aprobador lo fusiona.
3. **Cuándo:** si la versión rompe la compatibilidad, recuerda lo que `docs/deploy.md` diga sobre el momento (por ejemplo, fuera de horario).
4. **Respaldo y migraciones**, cada comando con confirmación del aprobador: el respaldo de "Base remota" del perfil (anota la hora UTC; el respaldo nunca se sube al repo) y las migraciones pendientes. Si una migración falla, **detente**: no crees la tag y sigue "Revertir".
5. **Tag** sobre el commit del merge del paso 2 (`git pull` antes): `git tag -a vX.Y.Z -m "Versión X.Y.Z"` y `git push origin vX.Y.Z`. **Pide confirmación antes del push** si la tag es lo que publica.
6. **Seguimiento:** lo que diga `docs/deploy.md` (por ejemplo `gh run watch` del Action de la tag). Si falla algo, propón revertir.
7. **Verificar y cerrar:** guía al aprobador por "Verificar después de publicar". Anota la publicación en `docs/progreso.md` (versión, migraciones, hora del respaldo, resultado) en una rama con su PR.

## Reglas

- Nunca publiques a producción por un camino que `docs/deploy.md` no describa.
- Nada contra la base remota de producción sin confirmación del aprobador y un respaldo antes.
- Nunca se borra ni se mueve una tag publicada. Si una versión sale mal, se revierte y se publica la siguiente.
- Todo en el idioma del perfil.
