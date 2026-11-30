# Seguridad

Lista de lo que hay que cuidar en {{NOMBRE}} y cómo se revisa. La usan:

- la plantilla de specs (sección "Seguridad"): al redactar un spec se eligen las amenazas que toca;
- la skill `odd:seguridad`: antes de cada PR revisa el código contra esta lista y corre las herramientas automáticas.

**Referencias vigentes:** OWASP Top 10 (edición {{OWASP_EDICION}}) y OWASP ASVS {{ASVS_VERSION}} (nivel 2).
**Última revisión de esta lista:** {{FECHA}}. Se revisa cada 3 meses con `/odd:seguridad actualizar`.

## Cómo se usa

- Las amenazas tienen número fijo (`S-01`, `S-02`…). Un spec las cita por número; no copia el texto.
- Cada amenaza dice **qué se exige** y **cómo se prueba**. Lo que se exige se vuelve criterio de aceptación del spec que la toca.
- Una amenaza nueva se agrega con el siguiente número en el mismo PR donde aparece.
- Una amenaza no se borra: si deja de aplicar, se marca "ya no aplica" con la decisión que lo explica.

## Gravedad de los hallazgos y qué bloquea un PR

| Gravedad    | Ejemplo                                                         | Qué pasa                                                      |
| ----------- | --------------------------------------------------------------- | ------------------------------------------------------------- |
| **Crítica** | Una ruta protegida responde sin permiso; un precio lo manda el cliente | Bloquea el PR. Se corrige en el mismo cambio                  |
| **Alta**    | Cookie de sesión sin `HttpOnly`; dependencia con CVE alta y parche | Bloquea el PR, salvo que {{APROBADOR}} lo acepte como riesgo |
| **Media**   | Falta un encabezado de seguridad; un error muestra detalles internos | Se corrige ahora o se anota en "Pendientes"                   |
| **Baja**    | Endurecimiento sin un caso de abuso claro                       | Se anota en "Pendientes"                                      |

## Amenazas

<!-- init propone una lista inicial según el stack. Formato de cada una:

**S-NN — Título.** OWASP A0N · ASVS VN.

- **Riesgo:** qué puede pasar, con un caso concreto.
- **Se exige:** reglas verificables.
- **Se prueba:** la prueba que lo demuestra.
-->

{{AMENAZAS}}

## Herramientas automáticas

| Herramienta | Qué revisa | Cómo se corre |
| ----------- | ---------- | ------------- |
{{HERRAMIENTAS}}

## Cómo se actualiza

`/odd:seguridad actualizar` consulta OWASP Top 10, OWASP ASVS y los avisos de seguridad de las dependencias principales, y propone cambios con su fuente. Nada se edita sin aprobación.

## Riesgos aceptados

| Hallazgo | Gravedad | Por qué se acepta | Aceptó | Fecha |
| -------- | -------- | ----------------- | ------ | ----- |

## Pendientes

| Hallazgo | Gravedad | Amenaza | Dónde se corrige |
| -------- | -------- | ------- | ---------------- |
