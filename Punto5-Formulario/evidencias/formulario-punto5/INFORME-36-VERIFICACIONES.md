# Informe de auditoría — Punto 5

Auditoría ejecutada con Chromium mediante `npm run audit:browser` contra `http://127.0.0.1:5177/`.

- Verificaciones funcionales: 36/36 aprobadas.
- Pruebas de robustez: 11/11 aprobadas.
- Escenarios visuales: 16/16 aprobados.
- Verificaciones sin comprobar: 0.
- Errores de consola: 0.
- Recursos fallidos: 0.
- Contraste mínimo computado: 5,17:1.

## Matriz individual

| Nº | Requisito | Evidencia | Resultado |
|---:|---|---|---|
| 1 | El formulario se muestra correctamente | Playwright #1 | APROBADO |
| 2 | El campo comienza vacío | Playwright #2 | APROBADO |
| 3 | Se puede escribir un nombre | Playwright #3 | APROBADO |
| 4 | El estado React se actualiza mientras escribe | Playwright #4 | APROBADO |
| 5 | Enviar nombre válido muestra bienvenida | Playwright #5 | APROBADO |
| 6 | El saludo usa el nombre enviado | Playwright #6 | APROBADO |
| 7 | Enter envía el formulario | Playwright #7 | APROBADO |
| 8 | El envío no recarga la página | Playwright #8 | APROBADO |
| 9 | Rechaza campo vacío | Playwright #9 | APROBADO |
| 10 | Rechaza solo espacios | Playwright #10 | APROBADO |
| 11 | Elimina espacios extremos | Playwright #11 | APROBADO |
| 12 | Normaliza espacios consecutivos | Playwright #12 | APROBADO |
| 13 | Acepta nombres de un carácter | Playwright #13 | APROBADO |
| 14 | Acepta nombres compuestos | Playwright #14 | APROBADO |
| 15 | Acepta tildes y ñ | Playwright #15 | APROBADO |
| 16 | Acepta apóstrofes y guiones | Playwright #16 | APROBADO |
| 17 | Rechaza más de 80 caracteres | Playwright #17 | APROBADO |
| 18 | Conserva texto después de un error | Playwright #18 | APROBADO |
| 19 | No muestra saludo inicial | Playwright #19 | APROBADO |
| 20 | Editar input no cambia saludo anterior | Playwright #20 | APROBADO |
| 21 | Nuevo envío actualiza bienvenida | Playwright #21 | APROBADO |
| 22 | Envío inválido conserva bienvenida válida | Playwright #22 | APROBADO |
| 23 | Dos clics rápidos son consistentes | Playwright #23 | APROBADO |
| 24 | El error desaparece tras corregir | Playwright #24 | APROBADO |
| 25 | F5 restablece el formulario | Playwright #25 | APROBADO |
| 26 | Responsive en 320 y 360 px | Playwright #26 | APROBADO |
| 27 | Responsive en tablet y escritorio | Playwright #27 | APROBADO |
| 28 | Sin scroll horizontal | Playwright #28 | APROBADO |
| 29 | Textos sin cortes | Playwright #29 | APROBADO |
| 30 | Flotantes no tapan controles | Playwright #30 | APROBADO |
| 31 | Tema claro/oscuro y persistencia | Playwright #31 | APROBADO |
| 32 | Navegación mediante Tab | Playwright #32 | APROBADO |
| 33 | Envío mediante teclado | Playwright #33 | APROBADO |
| 34 | Errores accesibles | Playwright #34 | APROBADO |
| 35 | Saludo con `aria-live` | Playwright #35 | APROBADO |
| 36 | Sin errores de consola | Playwright #36 | APROBADO |

## Robustez adicional

| Prueba | Resultado |
|---|---|
| Nombre de exactamente 80 caracteres | APROBADO |
| Nombre de 81 caracteres | APROBADO |
| Múltiples espacios | APROBADO |
| Unicode, apóstrofes y guiones | APROBADO |
| Nombre largo sin espacios | APROBADO |
| Etiquetas HTML renderizadas como texto | APROBADO |
| Envíos consecutivos | APROBADO |
| Cambios rápidos en el input | APROBADO |
| Modo oscuro | APROBADO |
| Zoom simulado al 200% | APROBADO |
| Dispositivo táctil | APROBADO |

## Verificaciones técnicas

- `npm run typecheck`: APROBADO.
- `npm run lint`: APROBADO.
- `npm run test -- --run`: APROBADO, 8/8 tests.
- `npm run build`: APROBADO.
- Viewports: 320×568, 360×640, 390×844, 768×1024, 1024×768, 1366×768, 1920×1080 y 2560×1440.
- Temas: claro y oscuro.
- Se verificaron overflow, controles flotantes, foco, teclado, touch, contraste, consola y recursos.

## Correcciones realizadas

- Se agregó estado independiente `nombreEnviado`.
- Se normalizaron espacios.
- Se agregó límite de 80 caracteres.
- Los errores ya no borran la última bienvenida válida.
- Se agregaron atributos ARIA para errores y bienvenida.
- Se redujo el espaciado móvil para evitar que `Volver arriba` cubra `Enviar` en 320 px.

## Dependencias

`npm audit` informa 12 vulnerabilidades moderadas en herramientas de desarrollo relacionadas principalmente con ESLint, TypeScript ESLint y `minimatch`. No hay vulnerabilidades de producción, altas ni críticas. No se utilizó `npm audit fix --force`.
