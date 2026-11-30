# {{NOMBRE}}

{{DESCRIPCION}}

## Con quién trabajas

- **{{APROBADOR}}** decide y aprueba. Si ves algo que conviene hacer distinto, propónselo con razones; la decisión es suya.
- **{{LECTORES}}** lee el repo para entender el proyecto sin haber estado en la conversación. Documenta cada cambio pensando en esa persona.
- Tú no decides solo. Si algo no está en `docs/`, pregunta. Si no se decide en ese momento, anótalo en `docs/preguntas-abiertas.md`.
- Todo en {{IDIOMA}}: documentación, mensajes de commit y PR.

## Al empezar y al terminar cada sesión

- **Al empezar:** `git pull` y lee `docs/progreso.md`. Ahí está en qué va el proyecto; tu memoria no viaja entre computadoras, el repo sí.
- **Al terminar:** actualiza `docs/progreso.md` (qué se hizo, qué sigue, qué quedó sin probar), commit y push.
- Toda decisión de negocio o arquitectura va en `docs/decisiones.md`, con número y fecha. Si cambia cómo funciona algo, se actualiza también `docs/funcionamiento.md` (y `docs/guia-tecnica.md` si aplica).

## Cómo se trabaja (plugin odd)

El perfil del proyecto está en `.claude/odd.md`. Todo cambio entra por `/odd:cambio`, que lo clasifica:

| Carril | Qué entra                                               | Cómo                                     |
| ------ | ------------------------------------------------------- | ---------------------------------------- |
| XS     | Texto, formato, documentación                           | Directo; una línea en `progreso.md`      |
| S      | Error contra una regla escrita, chico y sin riesgo alto | Tarjeta en `docs/fixes/` (`/odd:fix`)    |
| M      | Funcionalidad chica o cambio de regla acotado           | Mini-spec en `docs/specs/` (`/odd:spec`) |
| L      | Funcionalidad grande o con riesgo alto                  | Spec completo (`/odd:spec`)              |

- **No se programa un spec (M o L) que no esté aprobado.**
- Antes del PR de un spec, o de un fix que toque riesgo alto, se corre `/odd:seguridad`. Un hallazgo crítico o alto bloquea el PR.
- Publicar a producción solo con `/odd:publicar`, siguiendo `docs/deploy.md`.
- **Diseño:** la referencia de pantallas está en la sección "Diseño" de `.claude/odd.md`. Las pantallas nuevas la siguen; donde no coincide con `docs/decisiones.md`, manda la decisión, y apartarse de ella es un "cambio al diseño" con su decisión. Una copia nueva del diseño entra con `/odd:diseno`.

## Qué leer antes de programar

1. `docs/funcionamiento.md`: qué hace el sistema.
2. `docs/guia-tecnica.md`: stack, estructura del código y reglas técnicas.
3. `docs/arquitectura.md`: componentes, capas y reglas de dependencia, flujos e integraciones. Un cambio que rompe una regla de dependencia no se hace sin una decisión.
4. `docs/decisiones.md` y `docs/preguntas-abiertas.md`.

## Reglas técnicas

{{REGLAS_TECNICAS_LISTA}}
- Nada de secretos en el repo.
