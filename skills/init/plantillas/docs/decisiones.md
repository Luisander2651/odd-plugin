# Decisiones

Registro de las decisiones de negocio y de arquitectura (hace el papel de los ADR). Cada una lleva número, fecha y quién la tomó. Una decisión no se borra: si otra la cambia, la nueva dice cuál cambia.

Formato de cada decisión:

```markdown
## NNN — Título corto (AAAA-MM-DD)

Decidió: …

- **Qué se decidió:** …
- **Por qué:** el problema que resuelve o lo que mejora.
- **Alternativas descartadas:** cuáles y por qué.
- **Qué cambia:** respecto a una decisión anterior (cuál) y qué documentos se actualizaron.
- **Para quien no programa:** en palabras simples, qué se nota (o "nada visible").
```

## 001 — Se trabaja con el plugin odd (AAAA-MM-DD)

Decidió: {{APROBADOR}}.

- **Qué se decidió:** los cambios entran por `/odd:cambio`, que los clasifica en cuatro carriles (XS directo, S tarjeta de fix, M mini-spec, L spec completo). Los specs se aprueban antes de programarlos; los fixes se reproducen con una prueba que falla antes de corregirlos.
- **Por qué:** documentar el porqué de cada cambio sin que un arreglo chico pague la ceremonia de un spec completo.
- **Alternativas descartadas:** spec completo para todo (demasiado lento en arreglos chicos); sin documentos (se pierde la causa de los errores y el porqué de las reglas).
- **Qué cambia:** se crean `docs/`, `.claude/odd.md` y la sección de flujo de `CLAUDE.md`.
- **Para quien no programa:** nada visible; el repo explica qué se hizo y por qué.
