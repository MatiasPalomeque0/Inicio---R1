# Informe de auditoría — Punto 4

Auditoría ejecutada con Chromium mediante `npm run audit:browser` contra `http://127.0.0.1:5176/`.

- Verificaciones ABML: 37/37 APROBADO.
- Verificaciones sin comprobar: 0.
- Verificaciones fallidas: 0.
- Límites adicionales: 7/7 APROBADO.
- Escenarios visuales: 16/16 APROBADO.
- Viewports visuales: 320, 360, 390, 768, 1024, 1366, 1920 y 2560 px, en claro y oscuro.
- Clave comprobada: `r1-punto4-tareas`.
- Evidencia detallada: `audit-results.json`.

## Matriz individual

| Nº | Requisito | Evidencia | Resultado |
|---:|---|---|---|
| 1 | Agregar una tarea válida | Playwright functional check #1 | APROBADO |
| 2 | Agregar varias tareas | Playwright functional check #2 | APROBADO |
| 3 | Rechazar un campo vacío | Playwright functional check #3 | APROBADO |
| 4 | Rechazar entradas solo con espacios | Playwright functional check #4 | APROBADO |
| 5 | Normalizar espacios consecutivos y extremos | Playwright functional check #5 | APROBADO |
| 6 | Rechazar textos de más de 120 caracteres | Playwright functional check #6 | APROBADO |
| 7 | Aceptar tildes, ñ, emojis y Unicode | Playwright functional check #7 | APROBADO |
| 8 | Permitir descripciones repetidas con IDs diferentes | Playwright functional check #8 | APROBADO |
| 9 | Evitar duplicación por un mismo envío | Playwright functional check #9 | APROBADO |
| 10 | Abrir confirmación de eliminación | Playwright functional check #10 | APROBADO |
| 11 | Cancelar eliminación sin modificar datos | Playwright functional check #11 | APROBADO |
| 12 | Confirmar eliminación | Playwright functional check #12 | APROBADO |
| 13 | Eliminar solo la tarea seleccionada | Playwright functional check #13 | APROBADO |
| 14 | Persistir eliminación después de recargar | Playwright functional check #14 | APROBADO |
| 15 | Abrir formulario de edición | Playwright functional check #15 | APROBADO |
| 16 | Mostrar datos actuales al editar | Playwright functional check #16 | APROBADO |
| 17 | Guardar modificación válida | Playwright functional check #17 | APROBADO |
| 18 | Rechazar modificaciones inválidas | Playwright functional check #18 | APROBADO |
| 19 | Cancelar edición sin guardar | Playwright functional check #19 | APROBADO |
| 20 | Conservar ID original | Playwright functional check #20 | APROBADO |
| 21 | Conservar estado completado/pendiente | Playwright functional check #21 | APROBADO |
| 22 | Persistir modificación después de recargar | Playwright functional check #22 | APROBADO |
| 23 | Mostrar todas las tareas existentes | Playwright functional check #23 | APROBADO |
| 24 | Mostrar correctamente estado vacío | Playwright functional check #24 | APROBADO |
| 25 | Mantener orden de creación | Playwright functional check #25 | APROBADO |
| 26 | Evitar duplicaciones accidentales en interfaz | Playwright functional check #26 | APROBADO |
| 27 | Marcar una tarea completada | Playwright functional check #27 | APROBADO |
| 28 | Desmarcar y volver a pendiente | Playwright functional check #28 | APROBADO |
| 29 | No afectar otras tareas al cambiar estado | Playwright functional check #29 | APROBADO |
| 30 | Persistir completar/reabrir después de recargar | Playwright functional check #30 | APROBADO |
| 31 | Recuperar tareas después de F5 | Playwright functional check #31 | APROBADO |
| 32 | Recuperar tareas en nueva sesión con mismo perfil | Playwright functional check #32 | APROBADO |
| 33 | Manejar almacenamiento vacío | Playwright functional check #33 | APROBADO |
| 34 | Manejar JSON corrupto sin sobrescribirlo | Playwright functional check #34 | APROBADO |
| 35 | Recuperar válidos y rechazar estructura inválida | Playwright functional check #35 | APROBADO |
| 36 | Informar errores de escritura | Playwright functional check #36 | APROBADO |
| 37 | No compartir datos ni almacenamiento con R2 | Playwright functional check #37 | APROBADO |

## Límites adicionales

| Escenario | Resultado |
|---|---|
| Texto de 1 carácter | APROBADO |
| Texto de exactamente 120 caracteres | APROBADO |
| Texto de 121 caracteres | APROBADO |
| Espacios extremos y consecutivos | APROBADO |
| Unicode, emojis y descripciones repetidas | APROBADO |
| Lista de 100 tareas sin overflow | APROBADO |
| Lista de 500 tareas sin overflow | APROBADO |

## Verificaciones técnicas

- `npm run typecheck`: APROBADO.
- `npm run lint`: APROBADO.
- `npm run test -- --run`: APROBADO, 13/13 tests.
- `npm run build`: APROBADO.
- `npm run audit:browser`: APROBADO, 37/37 funcionales, 7/7 límites y 16/16 visuales.
- Consola y recursos: sin errores en las páginas visuales auditadas.
- Contraste computado: muestras por encima del mínimo WCAG AA usado por el auditor.

## Corrección realizada

El parser de `localStorage` ahora conserva el JSON sintácticamente corrupto en `r1-punto4-tareas-datos-corruptos` antes de continuar con una lista vacía y mostrar un aviso. También se aclaró el mensaje para entradas compuestas solamente por espacios. No se modificaron otros puntos, R2 ni snapshots históricos.
