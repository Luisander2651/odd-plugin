# Progreso

Al terminar cada sesión de trabajo se anota aquí qué se hizo y qué sigue. Lo más reciente va arriba. Los cambios XS van en una sola línea.

Formato:

```markdown
## AAAA-MM-DD — Qué se hizo (rama `…`)

- **Hecho:** …
- **Pruebas:** cuántas pasan; lint, formato y tipos.
- **Seguridad:** resultado de `/odd:seguridad`, o por qué no se corrió.

**Sin probar:** …

**Sigue:** …
```

## AAAA-MM-DD — Arranque con odd

- **Hecho:** `/odd:init` generó el perfil (`.claude/odd.md`), la sección de flujo de `CLAUDE.md` y los documentos base de `docs/`.

**Sigue:** llenar `docs/funcionamiento.md` y `docs/guia-tecnica.md` con lo que ya existe, y revisar la lista de amenazas de `docs/seguridad.md`.
