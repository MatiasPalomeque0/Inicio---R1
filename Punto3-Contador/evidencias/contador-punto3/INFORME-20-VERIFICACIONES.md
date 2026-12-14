# Informe de auditoría definitiva — Punto 3

Auditoría ejecutada con Chromium mediante `npm run audit:browser` contra `http://127.0.0.1:5175/`.

- Verificaciones funcionales: 20/20 aprobadas.
- Pruebas de límites: 5/5 aprobadas.
- Escenarios visuales: 14/14 aprobados.
- Verificaciones sin comprobar: 0.
- Errores de consola: 0.
- Recursos fallidos: 0.
- Contraste mínimo computado: 5,70:1.

## Matriz funcional

| Nº | Prueba | Evidencia | Resultado |
|---:|---|---|---|
| 1 | Abrir la aplicación muestra 0 | Playwright functional check #1 | APROBADO |
| 2 | Incrementar una vez muestra 1 | Playwright functional check #2 | APROBADO |
| 3 | Incrementar nuevamente muestra 2 | Playwright functional check #3 | APROBADO |
| 4 | Decrementar desde 2 muestra 1 | Playwright functional check #4 | APROBADO |
| 5 | Decrementar hasta cero | Playwright functional check #5 | APROBADO |
| 6 | Decrementar desde cero muestra -1 | Playwright functional check #6 | APROBADO |
| 7 | Continuar decrementando produce -2, -3 y -4 | Playwright functional check #7 | APROBADO |
| 8 | Incrementar desde negativos se aproxima a cero | Playwright functional check #8 | APROBADO |
| 9 | Cruzar de negativo a positivo | Playwright functional check #9 | APROBADO |
| 10 | Cruzar de positivo a negativo | Playwright functional check #10 | APROBADO |
| 11 | 100 incrementos producen 100 | Playwright functional check #11 | APROBADO |
| 12 | 100 decrementos producen -100 | Playwright functional check #12 | APROBADO |
| 13 | 100 incrementos y 100 decrementos producen 0 | Playwright functional check #13 | APROBADO |
| 14 | Alternar operaciones respeta la matemática | Playwright functional check #14 | APROBADO |
| 15 | Clics consecutivos rápidos no pierden actualizaciones | Playwright functional check #15 | APROBADO |
| 16 | Interacciones sostenidas mantienen el estado | Playwright functional check #16 | APROBADO |
| 17 | Recargar vuelve a 0 | Playwright functional check #17 | APROBADO |
| 18 | Nueva pestaña comienza en 0 | Playwright functional check #18 | APROBADO |
| 19 | Teclado activa ambos botones y mantiene foco visible | Playwright functional check #19 | APROBADO |
| 20 | Interactuar no recarga ni navega | Playwright functional check #20 | APROBADO |

## Límites adicionales

| Prueba | Resultado |
|---|---|
| 1.000 incrementos | APROBADO |
| 1.000 decrementos | APROBADO |
| Alternancia rápida balanceada | APROBADO |
| Valores positivos y negativos de varias cifras | APROBADO |
| Recarga después de operaciones y ausencia de persistencia | APROBADO |

## Auditoría técnica y visual

- `npm run typecheck`: APROBADO.
- `npm run lint`: APROBADO.
- `npm run test -- --run`: APROBADO, 5/5 tests.
- `npm run build`: APROBADO.
- Viewports: 320×568, 360×800, 390×844, 768×1024, 1024×768, 1366×768 y 1920×1080.
- Temas: claro y oscuro.
- Se verificaron overflow de documento y elementos, botones dentro del viewport, valores largos, contraste, consola, recursos, foco y teclado.
- `useState<number>(0)` y actualizaciones funcionales confirmados en `src/components/Contador/Contador.tsx`.
- No existe persistencia del valor del contador ni manipulación manual del DOM.

## Dependencias

`npm audit` mantiene 12 vulnerabilidades moderadas en dependencias de desarrollo relacionadas principalmente con ESLint, TypeScript ESLint y `minimatch`. No hay vulnerabilidades de producción, altas ni críticas. No se utilizó `npm audit fix --force`. Las alertas quedan documentadas porque las correcciones disponibles implican cambios mayores o no ofrecen una actualización compatible segura.
