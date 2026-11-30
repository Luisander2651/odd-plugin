---
name: explorar
description: Convierte una idea de producto ("quiero una API para registrar hábitos") en los documentos de un proyecto con odd - funcionamiento.md por módulo con reglas verificables, stack y modelo de datos en guia-tecnica.md, componentes, capas, flujos e integraciones en arquitectura.md, decisiones, preguntas abiertas con su supuesto, amenazas del dominio en seguridad.md y, al final, el mapa de specs. Entrevista por rondas cortas con opciones y recomendación. La llama odd:init cuando hay una idea y funcionamiento.md está vacío; también "/odd:explorar <idea>" o "/odd:explorar <módulo>" para profundizar un módulo nuevo ("explora el módulo de recordatorios", "quiero agregar pagos, ayúdame a definirlo").
argument-hint: '<idea del producto | nombre de un módulo>'
---

# Explorar el producto

Antes de cualquier paso, lee `.claude/odd.md` (el perfil) si existe: idioma, quién aprueba, dominios de riesgo alto y su subsección "explorar" de "Reglas adicionales por skill". Lee también lo que ya haya en `docs/funcionamiento.md`, `docs/guia-tecnica.md`, `docs/decisiones.md`, `docs/preguntas-abiertas.md` y `docs/specs/LEEME.md`, para no preguntar lo que ya está decidido.

- **Idea completa** (producto nuevo o `funcionamiento.md` vacío): las cuatro rondas.
- **Un módulo** (`/odd:explorar recordatorios`, o una funcionalidad que no está en `funcionamiento.md`): solo las rondas 2 y 3 sobre ese módulo, más lo que toque de la 4.

La meta es que, al terminar, alguien pueda redactar el primer spec sin volver a preguntar lo básico. No es redactar specs: eso es `odd:spec`.

## Cómo preguntar

- **Rondas cortas:** de 2 a 4 rondas, con **no más de 5 preguntas** cada una, en un solo mensaje por ronda.
- **Cada pregunta trae opciones y tu recomendación**, con la razón en una línea. Ejemplo: "¿Un usuario o varios? a) uno solo, sin cuentas; b) cuentas con correo y contraseña; c) inicio con Google. Recomiendo b: una API de hábitos se usa desde varios dispositivos."
- Se vale contestar "lo que recomiendes", "no sé" o saltarse una. **Lo recomendado y aceptado es decisión; lo no contestado va a preguntas abiertas con su supuesto.** Nunca lo inventes en silencio.
- No preguntes lo que puedes deducir de la idea o del repo; dilo como supuesto en la ronda siguiente para que lo corrijan.
- Pregunta por lo que cambia el diseño del sistema, no por detalles de pantalla.
- Si en una ronda aparece algo más grande de lo esperado (por ejemplo, pagos), dilo y pregunta si entra ahora o queda fuera.

## Ronda 1: para quién y qué

1. Quién lo usa y qué problema resuelve, en una línea.
2. Roles y qué puede hacer cada uno.
3. Los **módulos o casos de uso** que propones a partir de la idea (por ejemplo: cuentas, hábitos, registro diario, rachas, recordatorios, estadísticas). Pide que quiten, agreguen o marquen lo que queda para después.
4. Cliente: solo API, web, móvil, o API para un cliente que harán después.
5. Volumen esperado y restricciones fuertes (costo cero, sin internet, plazo, una región).

## Ronda 2: reglas y datos de cada módulo

Por cada módulo que entra, en pocas líneas, propón y pregunta:

- las **reglas** que el sistema hace cumplir, escritas de forma verificable ("una racha se rompe si un día programado no se marca antes de las 23:59 en la zona horaria del usuario"), y los casos borde que cambian el diseño (zona horaria, edición de días pasados, borrar datos);
- las **entidades** y sus datos principales;
- lo que el módulo **no** hace.

Agrupa: si son más de 5 preguntas, deja las de los módulos de fases posteriores para la ronda 3 o para preguntas abiertas.

## Ronda 3: técnica

1. **Stack y arquitectura** propuestos con razones: lenguaje, framework, base de datos, hosting y **cómo se reparte** (un servicio o varios, capas, tareas programadas, colas), considerando las restricciones de la ronda 1 y lo que ya haya en el repo. Si el usuario ya trae uno, solo confirma.
2. **Autenticación y sesiones**, si hay cuentas.
3. **Integraciones** (correo, notificaciones push, pagos, modelos de IA) y si son de la primera versión.
4. **Despliegue:** dónde vive, entornos, y si se publica manual o por Action desde una tag.
5. **Dominios de riesgo alto** que propones desde lo explorado (datos personales, permisos entre usuarios, dinero…).

## Ronda 4: confirmación

Presenta un **resumen** de lo que vas a escribir: módulos con sus reglas principales, decisiones tomadas, preguntas abiertas con su supuesto, stack y dominios de riesgo alto. **Detente y espera el "sí".** Si corrigen algo, ajusta y vuelve a mostrar solo lo que cambió.

## Escribir

Con el "sí", llena los documentos (si no existen, créalos desde las plantillas de `odd:init`; si existen, agrega sin borrar lo que hay):

- **`docs/funcionamiento.md`:** una sección por módulo, numerada (`## 3. Módulo 1 — Hábitos`), con sus reglas verificables y lo que no hace. La sección 1 dice para quién es; la 2, roles y permisos; la última, lo que el sistema no hace todavía. Cita las preguntas abiertas donde aplican (`(P-03)`).
- **`docs/guia-tecnica.md`:** stack, estructura de código propuesta, reglas técnicas que salen de lo explorado (por ejemplo, fechas en UTC y zona horaria por usuario), modelo de datos con las entidades, pruebas, entornos y límites del proveedor.
- **`docs/decisiones.md`:** una decisión por cada cosa que se decidió en las rondas (stack, arquitectura, cada regla de negocio no obvia), con el siguiente número libre y el formato del archivo. "Decidió: <aprobador>, en la exploración del AAAA-MM-DD".
- **`docs/preguntas-abiertas.md`:** cada pregunta no contestada, con a quién, el supuesto mientras tanto y, después del mapa, qué specs bloquea o afecta.
- **`docs/seguridad.md`:** amenazas **del dominio** además de las del stack (por ejemplo, ver los hábitos de otro usuario, abuso de recordatorios, borrado de cuenta y datos personales), con riesgo, qué se exige y cómo se prueba.
- **Perfil (`.claude/odd.md`):** dominios de riesgo alto, reglas técnicas, modo de despliegue y comandos del stack si ya se conocen.
- **`docs/progreso.md`:** una entrada con lo explorado y lo que quedó abierto.

- **`docs/arquitectura.md`:** vista general con diagrama de contexto, tabla de componentes (qué hace, dónde vive, qué datos posee, qué módulos cubre), capas con reglas de dependencia numeradas (`A-1`, `A-2`…) que se puedan revisar en un diff, un diagrama de secuencia por cada flujo que cruza componentes o toca riesgo alto (citando la regla de `funcionamiento.md` que cumple), integraciones con su cuota y qué pasa si fallan, y dónde corre cada componente. Diagramas en Mermaid. En el resumen de la ronda 4, muestra la tabla de componentes y las reglas de dependencia.

Revisa que lo escrito no contradiga decisiones anteriores; si choca, dilo antes de escribir.

## Al final: el mapa

Sigue con `odd:spec` en modo **mapa**: fases, specs por módulo, la base (esqueleto, CI de calidad y seguridad, Publicación) y los bloqueos por preguntas abiertas. Ese modo tiene su propia confirmación.

En modo módulo, el mapa solo agrega los specs del módulo, en la fase y posición donde se necesitan.

## Reglas

- Todo en el idioma del perfil (o el de la conversación, si aún no hay perfil).
- Nada de código: solo documentos.
- No hagas commit salvo que lo pidan.
