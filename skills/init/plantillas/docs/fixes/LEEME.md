# Fixes

Un **fix** corrige un error de algo ya fusionado en la rama principal: el sistema no cumple lo que dicen `funcionamiento.md`, `decisiones.md` o un spec terminado. No cambia qué debe hacer el sistema; para eso está un spec.

- Cada fix deja escrita la **causa**, la **prueba que reproduce el error** y **dónde más pasaba**, no solo el arreglo.
- Hay dos formatos (lo decide `/odd:cambio`):
  - **Tarjeta (S):** [tarjeta.md](tarjeta.md). Error chico, sin contratos, migraciones ni dominios de riesgo alto. No espera aprobación, salvo que haya dos soluciones razonables.
  - **Completo:** [plantilla.md](plantilla.md). Toca un dominio de riesgo alto, datos ya guardados mal o una migración. Espera aprobación antes de corregir.
- El procedimiento está en la skill `odd:fix` (`/odd:fix`).
- Un error encontrado en la revisión de un spec cuyo PR sigue abierto **no** es un fix: se corrige en ese spec.

## Versión

Un fix **siempre es PARCHE**: no rompe contratos, no agrega funcionalidad y solo lleva migraciones compatibles hacia atrás. Si no se puede así, pasa a **Convertido** y sigue como spec. El fix no crea la tag: `odd:publicar` junta los fixes **Terminado** sin "Publicado en".

## Estados

| Estado            | Significa                                                       |
| ----------------- | --------------------------------------------------------------- |
| **Reportado**     | Se anotó el síntoma; falta reproducirlo                         |
| **Diagnosticado** | Hay prueba que lo reproduce y causa raíz; espera revisión (solo completo) |
| **Aprobado**      | Se aprobó la solución (solo completo)                           |
| **En progreso**   | Hay una rama `fix/NNN-nombre` con trabajo                       |
| **Terminado**     | El PR se fusionó y la prueba de regresión pasa                  |
| **Convertido**    | Arreglarlo exigía cambiar una regla: pasó a un spec (cuál)      |

## Índice

| Fix | Nombre | Formato | Origen | Estado | Publicado en | Notas |
| --- | ------ | ------- | ------ | ------ | ------------ | ----- |
