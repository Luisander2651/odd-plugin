# Publicación

Cómo se publica {{NOMBRE}}. La skill `odd:publicar` sigue este documento y **este documento manda sobre la skill**: si cambian los pasos, se cambian aquí.

## Entornos

| Entorno    | Dónde | Cuándo se publica |
| ---------- | ----- | ----------------- |
| Local      |       | Siempre           |
| Pruebas    |       |                   |
| Producción |       | Solo con `/odd:publicar` |

## Versiones (semver)

Cada publicación a producción lleva una versión `MAYOR.MENOR.PARCHE` y una tag `vMAYOR.MENOR.PARCHE`.

| Sube       | Cuándo                                                  |
| ---------- | ------------------------------------------------------- |
| **MAYOR**  | Rompe la compatibilidad: {{ROMPE_COMPATIBILIDAD}}       |
| **MENOR**  | Funcionalidad nueva; lo anterior sigue funcionando      |
| **PARCHE** | Corrección de un error (todo fix es PARCHE)             |

- Mientras el sistema esté en `0.x`, el MENOR hace de MAYOR.
- Si solo entran fixes, es PARCHE; si entra algún spec, manda el spec.

## Antes de publicar

1. La rama principal está limpia y al día.
2. Lo que se va a publicar ya se revisó en pruebas (si hay entorno de pruebas).
3. Pruebas, lint, formato y `/odd:seguridad` sin hallazgos críticos o altos.
4. Las migraciones nuevas desde la última tag son compatibles hacia atrás (abajo).
5. Las notas de versión están en `docs/versiones.md`.

## Migraciones compatibles hacia atrás

- **Se puede:** agregar una tabla, una columna que acepte `NULL` o tenga valor por defecto, un índice.
- **No se puede en una sola versión:** borrar o renombrar una columna o tabla, cambiar su tipo, agregar un `NOT NULL` sin valor por defecto. Se hace en dos versiones: primero el código deja de usarla; después la migración la borra.

## Pasos para publicar a producción

<!-- Los pasos propios del proveedor: respaldo de la base, migraciones, tag, quién o qué publica (Action, CLI), con cada comando. -->

1. Respaldo de la base remota: {{BASE_REMOTA}}
2. Migraciones pendientes:
3. Tag `vX.Y.Z` sobre el commit de la versión y push de la tag.
4. Seguimiento de la publicación:

## Verificar después de publicar

<!-- Qué se revisa a mano en producción. -->

## Revertir

<!-- Cómo se vuelve a la versión anterior. Una tag publicada nunca se borra ni se mueve: si una versión sale mal, se revierte y se publica la siguiente. -->
