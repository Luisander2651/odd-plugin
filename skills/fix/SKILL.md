---
name: fix
description: Corrige un error de algo ya fusionado en la rama principal (no cumple funcionamiento.md, decisiones.md o un spec terminado), en un proyecto con odd. Dos formatos - tarjeta (S, sin aprobación) y completo (riesgo alto, contratos, migraciones o datos dañados, con aprobación). Úsala desde odd:cambio, con "/odd:fix NNN" o para saber en qué va un fix. No la uses para funcionalidad nueva ni para cambiar una regla (eso es odd:spec), ni para un error en un spec cuyo PR sigue abierto.
argument-hint: '[descripción del error, o número del fix]'
---

# Fixes

Un **fix** hace que el sistema cumpla lo que ya está escrito; no cambia qué debe hacer. Queda documentado en `docs/fixes/NNN-nombre-corto.md` para que quede la causa, no solo el arreglo.

Antes de cualquier paso, lee:

- `.claude/odd.md` (el perfil): quién aprueba, comandos, dominios de riesgo alto, rutas de contratos y migraciones, base remota, rama principal e idioma. Sigue también su subsección en "Reglas adicionales por skill". Si no existe, sugiere `/odd:init` y detente.
- `docs/fixes/LEEME.md` (índice, estados y reglas) y la plantilla del formato: `tarjeta.md` o `plantilla.md`.

## Formato

Si viene de `odd:cambio`, el formato ya está decidido (S → tarjeta, S+ → completo). Si no:

| Situación                                                                                    | Formato      |
| -------------------------------------------------------------------------------------------- | ------------ |
| Hasta 3 archivos, sin contratos, migraciones ni dominios de riesgo alto, sin datos dañados   | **Tarjeta**  |
| Toca un dominio de riesgo alto, un contrato, una migración o hay datos ya guardados mal      | **Completo** |
| El arreglo exige cambiar una regla escrita o agregar funcionalidad                           | No es fix: `odd:spec` (el fix queda **Convertido**) |

Si un fix con tarjeta resulta tocar riesgo alto, contratos o migraciones, **pásalo a completo en cuanto lo sepas** y dilo.

Identifica el fix (número o nombre en el índice) y su estado; el estado define el paso:

| Estado        | Paso                        |
| ------------- | --------------------------- |
| No existe     | 1. Reproducir y diagnosticar |
| Diagnosticado | 2. Aprobación (completo)    |
| Aprobado      | 3. Corregir                 |
| En progreso   | 3. Continuar                |
| Terminado     | Solo informar               |
| Convertido    | Decir a qué spec pasó       |

## 1. Reproducir y diagnosticar

1. Toma el siguiente número libre del índice y copia la plantilla del formato a `docs/fixes/NNN-nombre-corto.md`. Agrega la fila al índice.
2. **Síntoma** con datos concretos, citando la regla que se rompe (`funcionamiento.md §N`, decisión NNN o `CA-n`).
3. **Reprodúcelo con una prueba que falle.** Si no se puede automatizar, dilo y describe la reproducción a mano. **No se corrige nada sin reproducirlo.**
4. **Causa raíz** con `archivo:línea`. "Faltaba validar X" no es causa; el porqué de que faltara sí lo es.
5. **Dónde más pasa:** busca el mismo patrón en el resto del código. Un fix corrige todas las apariciones, o dice cuáles deja y dónde quedan.
6. Solo en **completo**:
   - **Daño:** datos ya guardados mal y en qué base. Si hay datos remotos que corregir, se anota; no se tocan sin confirmación del aprobador y sin el respaldo del perfil ("Base remota").
   - **Solución** con la alternativa descartada. Debe seguir siendo **PARCHE**: sin cambios incompatibles en los contratos, sin migraciones que no sean compatibles hacia atrás (`docs/deploy.md`) y sin funcionalidad nueva. Si la única solución buena rompe eso, el fix pasa a **Convertido** y se sigue `odd:spec`.
   - **Seguridad:** amenazas de `docs/seguridad.md` que toca; si el error es una falla de seguridad, su gravedad.
   - Estado **Diagnosticado**.

## 2. Aprobación

- **Tarjeta:** no se detiene. Sigue al paso 3, salvo que haya **dos soluciones razonables** con consecuencias distintas: entonces presenta las dos en pocas líneas, recomienda una y espera.
- **Completo:** presenta al aprobador síntoma, causa, dónde más pasa, solución y si hay migración o datos que corregir. **Detente y espera su respuesta.** Cuando apruebe: estado **Aprobado** y "Aprobado por: nombre, AAAA-MM-DD", en el fix y en el índice. Si al revisarlo decide algo de negocio o arquitectura, va a `docs/decisiones.md`; si eso cambia una regla, el fix pasa a **Convertido**.

## 3. Corregir

1. Rama `fix/NNN-nombre-corto` desde la rama principal actualizada. Estado **En progreso**.
2. **Primero el commit con la prueba que falla; después el arreglo.** Así el historial demuestra que la prueba detectaba el error.
3. **Mínimo necesario.** Nada de refactorizar ni agregar funciones; eso se propone aparte. El arreglo respeta las reglas de dependencia de `docs/arquitectura.md`; si la causa es justo una violación de una de ellas, dilo en la causa. Si arreglarlo exige mover un límite, el fix pasa a **Convertido**.
4. Revisa que siga siendo PARCHE: `git diff <rama principal>...HEAD` sobre las rutas de contratos y migraciones del perfil. Si algo cambió de forma incompatible, detente y avisa.
5. Pruebas, lint y formato del perfil pasan.
6. **Seguridad:** en **completo**, o si el arreglo terminó tocando el servidor, permisos o datos, corre `odd:seguridad` (Revisar); un hallazgo crítico o alto bloquea el PR. En tarjeta sin efecto en el servidor, no se corre: anótalo en una línea en el PR.

## 4. Cerrar

1. Completo: llena **Notas de la corrección**. Tarjeta: si algo cambió respecto a lo escrito, corrige la tarjeta.
2. Si se corrigió un spec terminado (por ejemplo, faltaba un criterio), agrega en sus Notas de implementación: "Corregido por el fix NNN".
3. Una entrada en `docs/progreso.md` (una línea basta en tarjeta).
4. Commit, push y PR hacia la rama principal. La descripción lleva el enlace al fix, la causa en una línea, la prueba de regresión, "Versión: PARCHE" y, si se corrió, la sección "Seguridad".
5. **No crees la tag ni toques `docs/versiones.md`:** eso lo hace `odd:publicar`.
6. Estado **Terminado** cuando se fusiona el PR (en el fix y en el índice). Si se fusiona en esta sesión, actualízalo; si no, la siguiente sesión lo hace al ver el PR fusionado.

## Reglas

- Todo en el idioma del perfil.
- Un fix por rama y por PR. Los números de fix son independientes de los de specs y decisiones.
- El índice (`docs/fixes/LEEME.md`) siempre refleja el estado real.
