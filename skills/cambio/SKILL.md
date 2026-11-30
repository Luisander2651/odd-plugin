---
name: cambio
description: Puerta de entrada de todo cambio en un proyecto con odd. Clasifica lo que se pide por tamaño (XS directo, S tarjeta de fix, M mini-spec, L spec completo) y lo manda a su carril. Úsala cuando se pida cualquier cambio, arreglo o funcionalidad ("/odd:cambio …", "arregla…", "agrega…", "hay un bug…", "cambia…") en un repo que tenga `.claude/odd.md`. No la uses para publicar (odd:publicar) ni para revisar seguridad (odd:seguridad).
argument-hint: '<qué se quiere cambiar>'
---

# Clasificar un cambio

Antes de cualquier paso, lee `.claude/odd.md` (el perfil), incluida su subsección "cambio" de "Reglas adicionales por skill". Si no existe, di que el proyecto no está inicializado, sugiere `/odd:init` y detente.

La meta es que cada cambio pague solo la ceremonia que necesita. Clasifica **una vez**, dilo en una línea y sigue; no pidas permiso para clasificar.

## 1. Entender qué se pide

1. Lee lo que se pide. Si nombra un spec o fix existente (`spec 004`, `fix 002`), no clasifiques: ve directo a `odd:spec` u `odd:fix`.
2. Ubica lo que toca: busca en el código (`Grep`/`Glob`) los archivos probables y, en `docs/funcionamiento.md`, `docs/decisiones.md` y los specs terminados, la regla que aplica.
3. Responde estas preguntas (sin escribirlas todas al usuario):
   - **¿Es un error o algo nuevo?** Error: el sistema no cumple una regla ya escrita. Nuevo: no hay regla, o hay que cambiar una.
   - **¿Cuántos archivos de código toca?**
   - **¿Toca un dominio de riesgo alto del perfil, un contrato o una migración?**
   - **¿Cuántos criterios de aceptación tendría?**

## 2. Elegir el carril

Usa los límites de la sección "Carriles" del perfil. Si el perfil no los trae, usa estos:

| Carril | Cuándo                                                                                               | Sigue con                       |
| ------ | ---------------------------------------------------------------------------------------------------- | ------------------------------- |
| **XS** | Solo texto, formato, documentación, comentarios o un typo, sin cambiar lo que hace el código         | Abajo, "Carril XS"              |
| **S**  | Error contra una regla escrita, hasta 3 archivos, sin contratos, migraciones ni riesgo alto          | `odd:fix`, formato **tarjeta**  |
| **S+** | Error contra una regla escrita que toca riesgo alto, contratos, migraciones o datos ya guardados mal | `odd:fix`, formato **completo** |
| **M**  | Algo nuevo o un cambio de regla, hasta 6 criterios, un módulo, sin funcionalidad nueva en riesgo alto | `odd:spec`, **mini-spec**       |
| **L**  | Algo nuevo con más de 6 criterios, varios módulos, o funcionalidad nueva en un dominio de riesgo alto | `odd:spec`, **spec completo**   |

- **Ante la duda, sube un carril.** Un cambio que parecía S y resulta tocar riesgo alto sube a S+ en cuanto se sepa, y se avisa.
- **Un error cuyo arreglo exige cambiar una regla escrita no es fix:** es M o L (y la decisión va a `docs/decisiones.md`).
- **Un error en un spec cuyo PR sigue abierto** no es fix: se corrige en ese spec.
- **M o L que ya está en el índice** de `docs/specs/LEEME.md`: usa ese spec (y su estado; si está **Bloqueado**, di qué pregunta lo bloquea en vez de redactarlo). **Si no está**, propón en qué fase y en qué posición va (antes o después de qué spec; el número no decide el orden) y agrégalo al índice al redactarlo, cruzado con las preguntas abiertas.
- **Arquitectura:** un cambio que agrega un componente o una integración, mueve un límite o rompe una regla de dependencia de `docs/arquitectura.md` es como mínimo **M**, y **L** si toca varios componentes; lleva su decisión. Un código que viola una regla de dependencia ya escrita es un error (S o S+).
- **Diseño:** una pantalla que no se ve como el diseño (sección "Diseño" del perfil) es un error (S o S+). **Apartarse a propósito del diseño** es como mínimo M y lleva su decisión de "cambio al diseño". Traer una copia nueva del diseño no es un cambio de código: es `/odd:diseno`.

## 3. Decirlo y seguir

Di en **una línea** el carril y por qué, por ejemplo: "Va como S (tarjeta de fix): `lower()` no quita acentos en `usuarios.ts`, 1 archivo, sin riesgo alto." El usuario puede cambiarlo ("hazlo como spec"); si lo hace, sigue con el carril que pidió.

Después sigue **en el mismo turno** con la skill del carril. No esperes confirmación del carril.

## Carril XS

1. Rama `cambio/nombre-corto` desde la rama principal (o la rama en la que ya se trabaja, si el usuario está en una).
2. Haz el cambio. Corre formato y lint del perfil (y pruebas si tocaste código).
3. Una línea en `docs/progreso.md` bajo la sesión del día.
4. Commit y PR (o commit en la rama actual si así se trabaja). Sin documento en `docs/specs/` ni `docs/fixes/`.

Si al hacerlo descubres que sí cambia lo que hace el código, detente y reclasifica.

## Reglas

- Todo en el idioma del perfil.
- La clasificación queda escrita en el documento del carril ("Tamaño" o "Formato"), para poder revisar después si los límites del perfil sirven.
- Si el mismo tipo de cambio se reclasifica varias veces, propón ajustar los límites en "Carriles" del perfil.
