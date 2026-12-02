# Perfil del proyecto (odd)

Las skills de odd (`explorar`, `cambio`, `spec`, `fix`, `seguridad`, `publicar`, `diseno`) leen este archivo antes de cada paso. Lo propio del proyecto se cambia aquí, nunca en las skills. Si un dato falta o dice "—", la skill lo pregunta y propone agregarlo.

## Proyecto

- **Nombre:** {{NOMBRE}}
- **Qué es:** {{DESCRIPCION}}
- **Idioma:** {{IDIOMA}} <!-- de documentos, código, commits y PR -->

## Personas

- **Aprueba:** {{APROBADOR}} <!-- quien aprueba specs, fixes con riesgo y publicaciones -->
- **Lee los documentos:** {{LECTORES}} <!-- quien no programa pero lee el repo para entenderlo; "nadie más" si no hay -->

## Comandos

- **Pruebas:** {{CMD_PRUEBAS}}
- **Lint:** {{CMD_LINT}}
- **Formato (revisar):** {{CMD_FORMATO}}
- **Tipos:** {{CMD_TIPOS}}
- **Seguridad automática:** {{CMD_SEGURIDAD}} <!-- "ninguna" si no hay -->
- **Correr en local:** {{CMD_DEV}}

## Documentos

- **Qué hace el sistema:** `docs/funcionamiento.md`
- **Cómo está hecho:** `docs/guia-tecnica.md`
- **Arquitectura:** `docs/arquitectura.md`
- **Por qué (decisiones):** `docs/decisiones.md`
- **Otros que hay que leer antes de programar:** {{OTROS_DOCS}}

## Diseño

La referencia de pantallas y flujos. Se importa y actualiza con `/odd:diseno`. Si no hay diseño, todo dice "—".

- **Carpeta:** {{DISENO_CARPETA}} <!-- por defecto diseno/ -->
- **Archivo principal:** {{DISENO_ARCHIVO}} <!-- p. ej. diseno/prototipo.html -->
- **Lógica legible:** {{DISENO_LOGICA}} <!-- copia legible de la lógica embebida, p. ej. diseno/referencia/logica.js; "—" si no trae -->
- **Fuente original:** {{DISENO_FUENTE}} <!-- enlace de Claude Design u otra herramienta -->
- **Copia del:** {{DISENO_FECHA}}
- **Cómo verlo:** {{DISENO_VER}} <!-- p. ej. configuración "diseno" de .claude/launch.json -->
- **Colores y fuente:** {{DISENO_TOKENS}}
- **Qué manda:** si el diseño y `docs/decisiones.md` no coinciden, manda la decisión. Apartarse del diseño se registra como "cambio al diseño" en `docs/decisiones.md`.
- **Lo que el diseño simplifica y no se copia:** {{DISENO_SIMPLIFICA}} <!-- datos de ejemplo, folios al azar, todo en el navegador… -->

<!-- La última línea de la fecha también se lleva en diseno/LEEME.md, con el historial de copias. -->

## Riesgo

- **Dominios de riesgo alto:** {{RIESGO_ALTO}} <!-- p. ej. dinero, inventario, permisos, sesiones, datos personales -->
- **Contratos** (lo que una API recibe o devuelve): {{RUTA_CONTRATOS}}
- **Migraciones:** {{RUTA_MIGRACIONES}}
- **Base remota:** {{BASE_REMOTA}} <!-- cómo se respalda antes de tocarla; "—" si no hay -->
- **Reglas técnicas que no se rompen:** {{REGLAS_TECNICAS}}

## Carriles

Límites para clasificar un cambio (`/odd:cambio`). Se ajustan con el uso.

- **S (fix con tarjeta):** hasta 3 archivos de código, sin tocar contratos, migraciones ni dominios de riesgo alto.
- **M (mini-spec):** hasta 6 criterios de aceptación y un solo módulo.
- **L (spec completo):** más de 6 criterios, varios módulos, o funcionalidad nueva en un dominio de riesgo alto.
- **Tamaño máximo de un spec:** unos 12 criterios; más, se divide.

## Modelos y delegación

- **Delegar tareas:** {{DELEGAR}} <!-- sí / no -->
- **Riesgo alto, seguridad y revisión de cada diff:** la sesión principal.
- **Riesgo medio:** agente `odd:implementador`.
- **Riesgo bajo:** agente `odd:auxiliar`.
- **Preparar un worktree para un agente:** {{CMD_PREPARAR_WORKTREE}} <!-- p. ej. "npm install"; "—" si no hace falta -->

## Ramas y versiones

- **Rama principal:** {{RAMA_PRINCIPAL}}
- **Prefijos:** `spec/`, `fix/`, `cambio/`, `publicar/`, `docs/`
- **Versiones:** semver, notas en `docs/versiones.md`.
- **Qué rompe la compatibilidad** (obliga a subir MAYOR, o MENOR en `0.x`): {{ROMPE_COMPATIBILIDAD}}
- **Publicación:** {{MODO_DESPLIEGUE}} <!-- "manual" (los comandos de docs/deploy.md desde el equipo) o "Action por tag" (subir la tag vX.Y.Z dispara el workflow que publica); "por decidir" hasta el spec de Publicación -->
- **Procedimiento:** `docs/deploy.md`.

## Consumo

Lo miden solos los hooks del plugin; no hay que correr nada.

- **Cada comando de odd** que no es un spec o fix (init con su exploración, explorar, spec mapa, diseno, publicar…): una tabla en `docs/consumo.md`.
- **Cada rama `spec/…` o `fix/…`:** la sección **Consumo** de su documento.
- **Costo estimado:** solo si existe `.claude/odd-precios.json` (precios en USD por millón de tokens, por modelo; formato en `scripts/odd-precios.ejemplo.json` del plugin). Sin ese archivo, solo tokens y minutos.
- Solo cuenta las sesiones de esta computadora.

## Reglas adicionales por skill

Lo propio del proyecto que no cabe arriba. Cada skill lee su subsección y la sigue además de sus pasos; si choca con la skill, manda lo de aquí.

### explorar

### cambio

### spec

<!-- p. ej. "leer la lógica del prototipo en …" -->

### fix

### seguridad

<!-- p. ej. amenazas que ningún escáner encuentra y hay que revisar siempre: S-05, S-06… -->

### publicar

<!-- p. ej. secretos que van antes de la primera publicación, avisos de horario -->

