# Auditoría final del proyecto R1

## Actualización vigente — Correcciones finales del 3 de noviembre de 2026

Se corrigieron exclusivamente los dos hallazgos de la auditoría visual unificada:

- El Punto 2 incorporó `--r1-accent-text`, con `#98502F` en claro y `#E09D7D` en oscuro. Las etiquetas `Alta`, `Listado`, `Props en React` y el identificador superior del ejercicio dejaron de utilizar el acento decorativo para texto pequeño.
- El auditor `Punto3-Contador/scripts/punto3-contador-audit.mjs` incorporó `2560 × 1440` a su lista oficial de resoluciones.

Mediciones de contraste realizadas con colores computados en Chromium:

| Combinación | Relación | WCAG AA |
|---|---:|---|
| `#98502F` sobre `#FFFDF8` | 5,86:1 | APROBADO |
| `#98502F` sobre `#F5F0E8` | 5,25:1 | APROBADO |
| `#E09D7D` sobre `#2D3832` | 5,39:1 | APROBADO |

El auditor del Punto 3 ahora ejecuta oficialmente 16 escenarios visuales: ocho resoluciones (`320×568`, `360×800`, `390×844`, `768×1024`, `1024×768`, `1366×768`, `1920×1080` y `2560×1440`) en claro y oscuro.

Pruebas posteriores de los Puntos 2 y 3: TypeScript, ESLint, Vitest, build, Playwright, consola, recursos y overflow sin errores. No se modificaron los Puntos 1, 4 ni 5, R2 ni los snapshots históricos.

## Actualización vigente — Punto 3 — 2 de noviembre de 2026

La revisión específica del proyecto independiente `Punto3-Contador` se ejecutó sin modificar los otros cuatro puntos ni los snapshots históricos. Se corrigió el tamaño visual del panel y el valor se expone como región viva con `role="status"` y `aria-live="polite"`.

Resultados verificables:

- `npm run typecheck`: aprobado.
- `npm run lint`: aprobado.
- `npm run test`: 5/5 tests aprobados.
- `npm run build`: aprobado.
- Playwright/Chromium: 16 combinaciones visuales aprobadas (320, 360, 390, 768, 1024, 1366, 1920 y 2560 px; claro y oscuro).
- Playwright funcional: 8/8 comprobaciones aprobadas, incluyendo negativos, pulsaciones rápidas, valor 1000, teclado, tema, retorno arriba y ausencia de reinicio. La acción de retorno se probó con una altura temporal exclusiva del contexto aislado de Playwright; el producto real no incorpora espacio artificial.
- Consola y recursos: 0 errores.
- Contraste computado en Chromium: muestras de encabezados, texto, valor, botones y control de tema por encima de WCAG AA; mínimo medido 5.70:1.
- Evidencias: `evidencias/contador-punto3/audit-results.json` y 16 capturas PNG.
- Dependencias: `npm audit --omit=dev` informa 0 vulnerabilidades de producción; `npm audit` informa 12 moderadas de desarrollo, sin altas ni críticas. El dry-run no propuso cambios compatibles sin alterar la herramienta de lint, por lo que se mantienen documentadas.

La comprobación de retorno arriba confirmó que permanece oculto cuando la página no tiene desplazamiento suficiente; no se agregó espacio artificial para forzar su aparición. El estado del Punto 3 es **APROBADO**, con la observación de dependencias de desarrollo aceptadas provisionalmente.

Fecha: 20 de octubre de 2026  
Alcance: versión activa del proyecto, sin modificar los snapshots históricos de `versiones/`.

> Esta auditoría corresponde a la versión verificada antes de retirar el entorno de testing para la entrega. El estado posterior de limpieza, instalación y compilación está documentado en docs/REVISION_ENTREGA_R1.md.

## Estado ejecutivo

**APROBADO CON OBSERVACIONES.**

Los cinco ejercicios están implementados y la regresión final ejecutada sobre la versión activa no detectó fallos: 139/139 pruebas Vitest, 94/94 pruebas Playwright, TypeScript, ESLint, build de producción y auditoría de dependencias terminaron correctamente.

La auditoría sí encontró dos problemas reales de comportamiento, ambos corregidos y cubiertos con pruebas: la navegación del Navbar no desplazaba hacia los destinos con hash y los formularios podían perder silenciosamente un borrador cuando otra pestaña modificaba el mismo registro. Permanecen observaciones de cobertura y diseño técnico, no fallos críticos: la prueba E2E usa Chromium de escritorio y móvil, no Firefox/WebKit; no se ejecutó axe; y las imágenes del gestor de tarjetas se almacenan como Data URL en `localStorage`, con el límite documentado de cuota del navegador.

## 1. Inventario y arquitectura

- Stack activo: React 19, TypeScript, Vite, React Router, Vitest, React Testing Library, user-event y Playwright.
- La aplicación se encuentra en `Frontend/`.
- `Backend/` existe únicamente para documentar que no se requiere API ni base de datos para el alcance actual. No se agregó un servidor artificial.
- La navegación usa `BrowserRouter` y mantiene las rutas de los cinco ejercicios, incluyendo `/listas`, `/tarjetas`, `/tarjetas/crear`, `/tarjetas/:id` y `/tarjetas/:id/editar`.
- La persistencia es local y versionada para listas/tareas, tarjetas y tema. No se promete sincronización entre dispositivos.
- La lógica del gestor de listas/tareas está separada en contexto, páginas, componentes, reglas y almacenamiento. El gestor de tarjetas separa presentación, formulario, reglas, contexto y persistencia.
- TypeScript está configurado en modo estricto. No se encontraron `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, esquemas `javascript:` ni claves de React basadas en índices en el código activo.
- Los archivos activos revisados permanecen por debajo de 1000 líneas. El archivo más grande es el contexto del gestor de listas/tareas y se mantiene debajo de ese límite.
- No se detectó un backend o base SQL aplicable; por ello no corresponden auditorías de CORS, consultas, claves foráneas o normalización de base de datos.

## 2. Estado por ejercicio

| Ejercicio | Funcionalidad | Validaciones | Pruebas ejecutadas | Estado |
|---|---|---|---:|---|
| Hola Mundo / Laboratorio CSS | Texto, controles CSS, presets, paneles, reset y CSS generado | Texto seguro, rangos, HTML como texto, teclado, tema y responsive | 16 Vitest + 12 E2E | APROBADO CON OBSERVACIONES |
| Tarjetas de presentación | CRUD múltiple, detalle, edición, búsqueda, orden, props y persistencia | Campos, URLs, imágenes, avatar, HTML como texto y doble envío | 28 Vitest + 26 E2E | APROBADO CON OBSERVACIONES |
| Contador | Incremento, decremento, reset y configuración desplegable | Enteros, paso, límites, valores finitos, estado pendiente y teclado | 18 Vitest + 10 E2E | APROBADO |
| Listas y tareas | CRUD, filtros, búsqueda, orden, estadísticas y persistencia | Duplicados normalizados, fechas, corrupción parcial, conflictos y XSS | 59 Vitest + 38 E2E compartidas | APROBADO CON OBSERVACIONES |
| Formulario simple | Estado controlado, bienvenida, limpieza y navegación | Unicode, espacios, límites, HTML como texto, foco y Enter | 18 Vitest + 8 E2E | APROBADO |

Los conteos E2E son escenarios ejecutados en dos proyectos Playwright: Chromium de escritorio y Chromium móvil. Los 38 escenarios de `app.spec.ts` cubren navegación, listas/tareas, tema, rutas, persistencia y responsive de la aplicación.

## 3. Problemas detectados y correcciones

| ID | Gravedad | Problema y reproducción | Archivos afectados | Corrección y resultado |
|---|---|---|---|---|
| AUD-001 | Media | Al pulsar un enlace del Navbar con hash, cambiaba la URL pero la sección destino podía quedar fuera del viewport. | `Frontend/src/components/layout/Navbar/Navbar.tsx`, `Frontend/tests/e2e/app.spec.ts` | Se agregó navegación coordinada con `useNavigate`, desplazamiento controlado y una aserción E2E de visibilidad del destino. Los 38 escenarios de app pasan. |
| AUD-002 | Media / integridad de datos | Un cambio recibido por `storage` podía resetear el formulario de lista, tarea o tarjeta y perder un borrador local sin advertencia. | `ListaFormPage.tsx`, `TareaFormPage.tsx`, `CardForm.tsx` y sus pruebas | Se conserva el borrador local, se muestra un conflicto accesible y se bloquea el guardado hasta resolverlo. Se agregaron tres pruebas reales; la suite completa pasa. |
| AUD-003 | Baja / observación | La pantalla histórica de tarjeta del ejercicio 2 conserva una validación de imagen más permisiva que el gestor nuevo. | `Frontend/src/components/ejercicios/TarjetaPresentacion/TarjetaPresentacion.tsx` | No se modificó porque forma parte de la compatibilidad del ejercicio original. El gestor principal sí valida MIME, tamaño y decodificación. Queda como deuda de consistencia si esa pantalla vuelve a aceptar archivos directamente. |
| AUD-004 | Baja / limitación técnica | El gestor de tarjetas guarda imágenes como Data URL en `localStorage`; varias imágenes grandes pueden acercarse a la cuota del navegador. | Persistencia del gestor de tarjetas | El límite por archivo y el manejo de error de escritura reducen el riesgo, pero `localStorage` no es escalable para una biblioteca grande. IndexedDB sería una evolución futura, fuera del alcance de esta auditoría. |
| AUD-005 | Baja / cobertura | No se ejecutaron Firefox, WebKit ni una herramienta automática axe. | Configuración de pruebas | No se marcaron como aprobadas. La cobertura declarada se limita a Chromium desktop/mobile y revisión de código más pruebas existentes de ARIA, foco y responsive. |
| AUD-006 | Baja / verificación visual | La inspección manual adicional en la ventana Brave abierta no pudo determinar una URL confiable y el controlador la detuvo por seguridad. | Entorno del navegador | No se declaró una aprobación visual manual. Se conserva como evidencia válida la ejecución Playwright y las comprobaciones de layout, estilos computados, tema y overflow. |

## 4. Resultados reales de pruebas

| Verificación | Comando | Resultado |
|---|---|---|
| Vitest + React Testing Library | `npm test -- --run` | **139/139**, 12 archivos, 12.99 s |
| Playwright | `npm run test:e2e` | **94/94**, 47 escenarios × 2 proyectos, 16.9 s |
| TypeScript | `npm run typecheck` | **APROBADO**, `tsc --noEmit` sin errores |
| ESLint | `npm run lint` | **APROBADO**, sin errores |
| Build de producción | `npm run build` | **APROBADO**, Vite transformó 95 módulos |
| Auditoría completa | `npm audit --audit-level=moderate` | **0 vulnerabilidades** |
| Auditoría sin desarrollo | `npm audit --omit=dev` | **0 vulnerabilidades de producción** |

No se alteraron aserciones para ocultar fallos. No se eliminaron pruebas. Las advertencias observadas durante Playwright corresponden a `NO_COLOR`/`FORCE_COLOR` de Node y no generaron errores de página ni fallos de prueba.

## 5. Seguridad

El estado actual de `npm audit` no contiene vulnerabilidades críticas, altas, moderadas ni bajas. El proyecto tenía documentadas cuatro entradas transitivas en un estado histórico; la auditoría actual confirma que ya no están presentes. No se utilizó `npm audit fix --force`.

También se verificó:

- Las entradas de usuario se renderizan como texto React y no como HTML.
- Las URLs del gestor de tarjetas aceptan protocolos seguros y se abren con protección de `rel`.
- Los archivos de imagen se validan por tipo, tamaño y decodificación en el gestor principal.
- Los datos de `localStorage` se validan y se recuperan de forma parcial cuando existe un registro corrupto, evitando descartar automáticamente todo el conjunto válido.
- No se encontraron secretos, contraseñas ni credenciales en el código revisado.
- Los errores de almacenamiento se informan; la aplicación no afirma que una escritura fallida haya quedado persistida.

## 6. Interfaz, responsive y accesibilidad

Las pruebas cubren 320, 375, 768, 1024 y 1920 px para las rutas que tienen matrices responsive. No se detectó desplazamiento horizontal accidental en la ejecución E2E. También pasan las verificaciones de tema claro/oscuro, persistencia del tema, etiquetas de controles, `alt`, estados vacíos, foco y atributos ARIA en los escenarios existentes.

La revisión no sustituye una auditoría manual completa con lector de pantalla. Los componentes relevantes usan etiquetas asociadas, foco visible, `aria-invalid`, `aria-describedby`, `aria-expanded` y `aria-controls` donde corresponde. Los paneles respetan la preferencia de movimiento reducido en los estilos existentes.

## 7. Documentación y snapshots

Se actualizaron los conteos actuales y las observaciones en:

- `README.md`
- `CHANGELOG.md`
- `docs/GUIA-LECTURA.md`
- `docs/TARJETAS_PRESENTACION.md`
- `docs/VALIDACIONES_TAREAS.md`
- `docs/VERIFICACION.md`
- Este informe: `docs/AUDITORIA_FINAL_R1.md`

Las cifras históricas se conservan como historial; la cifra vigente es 139 pruebas Vitest y 94 pruebas E2E. Los snapshots históricos de `versiones/` no fueron modificados.

## 8. Limitaciones y pendientes

1. Ampliar la matriz Playwright a Firefox y WebKit si el entorno de entrega lo requiere.
2. Ejecutar una auditoría automática con axe u otra herramienta equivalente si se incorpora como dependencia de QA.
3. Repetir una inspección visual manual en Brave cuando exista una pestaña local con URL verificable; la revisión realizada en este turno quedó bloqueada por el entorno, no por la aplicación.
4. Unificar la validación estricta de imágenes de la pantalla histórica de tarjeta con la del gestor nuevo si ambas rutas deben ofrecer exactamente el mismo contrato.
5. Considerar IndexedDB para una colección grande de tarjetas con imágenes; no es necesario para el alcance local actual.
6. La coordinación entre pestañas detecta conflictos mediante eventos de almacenamiento, pero no constituye sincronización transaccional entre dispositivos.

## 9. Conclusión

El proyecto está técnicamente preparado para la entrega **con las observaciones indicadas**. Las cinco áreas principales funcionan, las correcciones críticas de navegación e integridad de borradores están verificadas y la regresión final no produjo fallos. No corresponde afirmar cobertura total de todos los motores de navegador ni de axe porque esas ejecuciones no se realizaron.
