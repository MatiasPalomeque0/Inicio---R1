# Auditoría funcional del Punto 4 de R1 — Lista de tareas

9 de diciembre de 2026 · Windows 11 · Matías Palomeque

Se revisó el Punto 4 en desarrollo en `http://localhost:5204/` y con el build de producción en una vista previa limitada a `http://127.0.0.1:6204/`. La vista previa se cerró al terminar. El tablero actualizado quedó visible en Brave en la pestaña existente del puerto 5204.

El respaldo previo, verificado por hash, está en `C:\Users\matia\AppData\Local\Trabajos_Lanzadores_Definitivos\Respaldos\Punto4-Auditoria-20261209-042430`. Contiene 63 archivos del proyecto, incluidos los artefactos de compilación que ya existían. Las dependencias instaladas quedaron fuera de la copia. No se cambió la configuración de dependencias. Se conservaron las evidencias anteriores y los otros proyectos.

## Resultados finales

| Verificación | Existentes | Nuevas | Aprobadas | Fallidas |
| --- | ---: | ---: | ---: | ---: |
| Vitest, unitarias e integración | 52 | 86 | 138 | 0 |
| Chromium en desarrollo, por grupo | 9 | 15 | 24 | 0 |
| Chromium con el build de producción, por grupo | 9 | 15 | 24 | 0 |
| Zoom nativo de Chromium, corridas adicionales | 0 | 8 | 8 | 0 |

Son **186 ejecuciones** de pruebas y grupos de las suites, más **8 comprobaciones de zoom nativo**. Los grupos de navegador contienen varias acciones y aserciones. Las ocho comprobaciones de zoom incluyen el control al 100 % y las escalas al 125 %, 150 % y 200 % en ambos entornos.

- TypeScript, lint y build de producción aprobados.
- Ambas suites de Chromium cerraron sin avisos o errores de consola, excepciones de página ni respuestas HTTP con estado de error registradas. El mensaje informativo normal de React DevTools se excluyó.
- Una corrida intermedia de desarrollo detectó que Vite seguía sirviendo una revisión anterior de `useTareas.ts`. Se verificó la respuesta del módulo, se invalidó la revisión anterior y se repitió la suite completa. La prueba de restauración del respaldo pasó después de ese paso y también en producción.
- Las escrituras, descargas, importaciones y fallos provocados se ejecutaron con tareas sintéticas en perfiles o contextos aislados. En el Brave habitual solo se observó el tablero y se abrió y canceló el formulario vacío.
- Evidencia de navegador [desarrollo](evidencias/lista-tareas/auditoria-exhaustiva-2026-12-09-dev.json), [producción](evidencias/lista-tareas/auditoria-exhaustiva-2026-12-09-produccion.json) y [zoom nativo](evidencias/lista-tareas/auditoria-exhaustiva-2026-12-09-zoom.json).

## Defectos y correcciones

P0 corresponde a pérdida o corrupción de datos. P1 indica una función principal incorrecta. P2 agrupa validación, usabilidad y accesibilidad. P3 corresponde a defectos visuales menores.

| Gravedad y defecto | Reproducción y resultado esperado | Resultado previo | Corrección y evidencia posterior |
| --- | --- | --- | --- |
| P1 · Pantalla en blanco si el navegador bloquea el almacenamiento | Abrir con la lectura del almacenamiento bloqueada. Deben aparecer el tablero y un mensaje que indique que se suspendió el guardado. | No se renderizaba el título. La lectura del tema lanzaba una excepción. | El selector usa el tema disponible aunque no pueda persistirlo. Chromium y Vitest verificaron el render, el aviso y el cambio de tema con almacenamiento bloqueado. |
| P1 · Respaldo con duplicados históricos irrecuperable por reemplazo | Migrar dos tareas activas históricas con el mismo contenido e IDs válidos distintos. Reemplazar por un tablero vacío y cargar la copia. Deben recuperarse ambas filas. | El archivo producido por la propia aplicación solo permitía combinar. La combinación omitía una de las filas. | El reemplazo con duplicados exige que las tareas coincidan exactamente con un respaldo válido del mismo almacenamiento. Chromium restauró ambos IDs, confirmó la persistencia tras recargar y rechazó un archivo equivalente con un ID alterado. |
| P1 · Reimportación de una tarea completada con ID en conflicto | Combinar dos veces un archivo con una tarea completada cuyo ID ya pertenece a otra fila. La segunda importación debe omitir la copia. | Cada importación asignaba un ID nuevo y agregaba otra copia. | El ID derivado es determinista y permite reconocer una copia previa incluso si se borró la fila que causó el conflicto. Se comprobó en Vitest y Chromium. |
| P1 · Pestaña desactualizada y riesgo P0 de escritura concurrente | Abrir el mismo origen en dos pestañas, guardar en una y operar en la otra. Los cambios independientes deben conservarse y un borrador obsoleto debe recibir aviso. | La segunda pestaña conservaba el total anterior después del guardado. El control anterior comparaba la versión y escribía en pasos distintos sin exclusión mutua. | Se escucha el evento `storage`. Chromium usa Web Locks para leer, validar y guardar de forma serializada. Las dos altas simultáneas quedaron guardadas, una edición vieja conservó el borrador y la eliminación en otra pestaña impidió recuperar accidentalmente la tarea. Se verificó riesgo en el diseño anterior, sin constatar pérdida de datos reales. |
| P1 · Fechas sin actualizar al pasar medianoche | Dejar el tablero abierto al cambiar el día. Una entrega de ayer debe verse como vencida. | La entrega conservaba «Vence hoy» inmediatamente después de la medianoche. | El reloj se programa hasta la siguiente medianoche local y se recalcula al volver a la pestaña. Pasó en Buenos Aires y Los Ángeles con reloj controlado. |
| P2 · Escape y Cancelar descartaban borradores de inmediato | Escribir o modificar datos y cerrar el formulario. Se debe poder volver a editar. | Escape cerraba el diálogo inmediatamente. | Confirmación dentro del mismo diálogo, con opción de seguir editando, recuperación del foco y conservación del borrador. Las pruebas también verifican la cancelación sin cambios. |
| P2 · Guardar sin cambios alteraba la fecha de modificación | Abrir y guardar una tarea sin tocar ningún campo. Se espera mantener el registro intacto. | Se escribía de nuevo y cambiaba `modificadaEn`. | Compara los campos normalizados. El almacenamiento se mantiene byte a byte al guardar sin cambios o seleccionar el estado actual. |
| P2 · Caracteres invisibles podían producir duplicados visuales | Guardar «Plan» y luego el mismo título con un espacio de ancho cero. | Se aceptaban dos tarjetas visualmente iguales. | Se validan separadores invisibles y controles. Se cubrieron acentos, espacios, Unicode equivalente, controles y emoji acompañado de texto. Se mantienen ZWJ y ZWNJ para usos legítimos. |
| P2 · Migración de texto anterior con controles invisibles | Cargar una tarea antigua con caracteres de control o marcas invisibles. La fila debe poder identificarse y su valor original debe conservarse. | El texto anterior podía aparecer engañosamente igual a otro o quedar incompatible al pasar al validador actual. | Representación visible de esos caracteres cuando el resultado cabe en el modelo actual. Se valida el objeto migrado y se deja intacta la clave anterior. Vitest cubrió idempotencia, IDs, controles y títulos largos con el mismo prefijo. |
| P2 · La creación bajo filtros daba la impresión de que faltaba la tarea | Crear una tarea que no coincide con los filtros actuales. El aviso debe explicar dónde quedó. | Aparecía únicamente «Tarea creada» con el tablero filtrado vacío. | El aviso identifica los filtros y la columna contraída cuando corresponde. Chromium verificó que los totales reflejan la tarea y que el aviso aclara su visibilidad. |
| P2 · Completar una tarea expandía una columna plegada | Contraer Completadas y mover una tarea a esa columna. El tablero debe respetar la preferencia. | La columna se expandía automáticamente. | Se conserva la columna contraída y se anuncia el cambio. Los contadores y la tarea persistida se mantienen. |
| P2 · El tema no se podía cambiar con un modal abierto | Abrir el formulario y alternar el tema. El modal, el borrador y los filtros deben conservarse. | El modal nativo volvía inoperable el control del navbar. | Se incluyó el mismo control dentro del diálogo, con estado de tema compartido. Chromium verificó creación, edición, importación y navegación del foco. |
| P2 · Un fallo al iniciar una descarga omitía la limpieza | Si falla la activación del enlace, la URL temporal y el enlace deben liberarse. | La limpieza quedaba después del clic y se omitía ante una excepción. | El bloque de limpieza se ejecuta al salir incluso si falla el clic. En Chromium se observaron creación y revocación de cada URL en descargas repetidas. |

No se clasificó un defecto visual P3 ni se atribuyó a los datos reales un fallo reproducido con datos de prueba.

## Cobertura funcional

| Área | Comprobaciones |
| --- | --- |
| Creación y validación | Título solo y formulario completo, escritura y contenido pegado, espacios y controles, símbolos, números, tildes y otros alfabetos, emoji con texto, 100 y 101 caracteres, campos masivos, descripción multilínea, HTML literal, prioridades, estados, envío con Enter y envíos rápidos. |
| Edición y duplicados | Cambios de texto, prioridad, estado y fecha, quitar campos opcionales, cancelar y descartar, conservar ID y creación, actualizar la modificación solo cuando hay cambios, nombres normalizados, prioridad excluida de la comparación, completar y repetir, rechazo al reabrir o combinar una coincidencia activa. |
| Tablero y estadísticas | Seis transiciones, misma selección, borrado con y sin filtros, clic fuera, confirmación roja, Escape, foco y teclado. Se contrastaron los contadores con las tareas guardadas. Buscar, filtrar, plegar y los fallos de escritura preservaron las estadísticas correspondientes. |
| Fechas y próximas entregas | Ayer, hoy, mañana, semana próxima y meses posteriores, fin de mes y de año, años bisiestos, fechas imposibles, fechas extremas de cuatro dígitos y medianoche abierta. Orden, empates, exclusiones, singular y plural, vencidas, edición y localización de una tarea oculta por filtros. |
| Búsqueda y filtros | Título y descripción, acentos, ñ, mayúsculas, espacios, combinación de criterios, limpieza, ausencia de coincidencias y aviso posterior al guardar una tarea filtrada. |
| Exportación e importación | Exportación del tablero vacío y completo con filtros, consistencia de formato y datos, ida y vuelta, cargas inválidas y mixtas, claves inesperadas, IDs repetidos y colisiones, combinación repetida, vista previa, reemplazo vacío, respaldo y restauración. Se comprobó que una revisión desactualizada de la vista previa obliga a revisar antes de confirmar nuevamente. |
| Persistencia | Recargas después de operaciones, cierre y reapertura de Chromium con el mismo perfil, datos anteriores, inválidos y futuros, fallos de lectura, cuota y escritura, respaldo fallido y escritura fallida después de guardar un respaldo. Se reprodujo el conflicto de dos pestañas sobre una misma tarea. |
| Accesibilidad y diseño | Teclado, Enter, Espacio, Escape, Tab y Shift+Tab, foco de diálogos, asociación de campos y mensajes, contraste destructivo en ambos temas y movimiento reducido. Matriz de 320, 360, 390, 768, 1024, 1366 y 1920 px. Zoom nativo en ambos temas, con el formulario largo dentro del ancho visible. |
| Robustez | Validación del conjunto antes de escribir, rechazo de propiedades inesperadas, texto renderizado por React, ausencia de `dangerouslySetInnerHTML` en el tablero, IDs estables, limpieza de listeners y URLs temporales, monitoreo de errores y solicitudes HTTP. |

Los flujos A–H se comprobaron mediante combinaciones de pruebas. Las secuencias de creación y reconstrucción usaron el historial guardado como referencia. El flujo móvil hizo el ciclo de alta, edición, cambio de estado, descarga, carga y borrado. La comprobación manual de Brave cubrió la vista en el tema ya activo, el formulario vacío con sus etiquetas y control de tema, y el regreso al tablero con Cancelar. Las pruebas de navegación y foco se ejecutaron en Chromium aislado.

## Rendimiento

Tiempos aproximados en milisegundos de una corrida final por entorno. Cada celda muestra desarrollo / producción. Las mediciones incluyen el tiempo de la interacción automatizada, renderizado y espera de persistencia.

| Tareas | Recargar | Buscar | Filtrar | Contraer | Mover | Editar | Eliminar | Exportar | Importar |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 48 / 26 | 15 / 11 | 5 / 3 | 31 / 31 | — | — | — | 98 / 90 | 87 / 73 |
| 1 | 41 / 20 | 10 / 9 | 4 / 3 | 29 / 31 | 28 / 32 | 122 / 95 | 91 / 108 | 95 / 84 | 75 / 71 |
| 10 | 45 / 24 | 11 / 9 | 5 / 3 | 30 / 30 | 24 / 29 | 126 / 110 | 92 / 93 | 90 / 90 | 81 / 82 |
| 100 | 96 / 45 | 16 / 14 | 4 / 3 | 66 / 37 | 18 / 25 | 121 / 123 | 109 / 93 | 88 / 95 | 115 / 92 |
| 500 | 255 / 123 | 36 / 28 | 4 / 3 | 93 / 72 | 49 / 33 | 269 / 183 | 271 / 147 | 88 / 80 | 211 / 184 |
| 1000 | 412 / 229 | 56 / 59 | 5 / 16 | 126 / 83 | 103 / 58 | 486 / 338 | 385 / 283 | 140 / 102 | 519 / 336 |

El mayor conjunto se pudo recargar, filtrar y guardar dentro de la cuota disponible del perfil aislado. La demora observada aumentó con el volumen. La corrida no justifica virtualizar las columnas para este ejercicio.

## Archivos modificados

- Aplicación y tema · `src/App.tsx`, `src/components/Navbar/Navbar.css`, `src/components/ThemeToggle/ThemeToggle.tsx`, `src/components/ThemeToggle/ContextoTema.ts` y `src/components/ThemeToggle/TemaProvider.tsx`.
- Tablero y diálogos · `src/components/ListaTareas/ListaTareas.tsx`, `ListaTareas.css`, `FormularioTarea.tsx`, `Dialogo.tsx`, `DialogoEliminacion.tsx`, `DialogoImportacion.tsx` y `TarjetaTarea.tsx`.
- Datos · `src/components/ListaTareas/useTareas.ts`, `storage.ts`, `archivosTareas.ts` y `validation.ts`.
- Pruebas · `src/App.test.tsx`, `src/AuditoriaPunto4.test.tsx`, `scripts/punto4-lista-audit.mjs` y `scripts/punto4-auditoria-exhaustiva.mjs`. La adaptación de pruebas anteriores espera el resultado de la escritura asíncrona y comprueba el flujo de descarte.
- Documentación y evidencia · `README.md`, este informe y los tres JSON vinculados. El build regeneró `dist/` y `tsconfig.tsbuildinfo`.

## Limitaciones reales

- Se verificaron Chromium y Brave. Quedaron fuera NVDA, VoiceOver, Firefox, Safari y un dispositivo físico. Las zonas y el paso de medianoche se probaron con reloj controlado. La cobertura combina casos unitarios, de integración y de navegador.
- Web Locks brinda exclusión mutua a las pestañas del mismo origen que usan el tablero actualizado. En un navegador sin esa API queda la lectura previa y la comprobación de versión; ese mecanismo es de mejor esfuerzo ante dos escrituras estrictamente simultáneas.
- Los respaldos automáticos residen en el mismo almacenamiento local. La excepción de restauración de duplicados históricos vale en ese perfil. En otro perfil, el mismo archivo permite combinar y omite duplicados. Cada respaldo consume cuota. Si no hay espacio para respaldar antes de reemplazar, se suspende el reemplazo y se conservan las tareas.
- Una estructura previa incompatible queda protegida contra escritura automática. Si un texto antiguo desborda el modelo después de representar los controles en forma visible, se conserva su original y se informa el bloqueo. La auditoría no reparó contenido de perfiles reales.
- En Brave habitual se hizo una inspección sin escrituras de tareas. No se extrapoló el resultado de la suite a todos los dispositivos, motores o condiciones de almacenamiento.

## Repetir las verificaciones

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test -- --maxWorkers=1
npm.cmd run build
npm.cmd run audit:browser
node.exe scripts/punto4-auditoria-exhaustiva.mjs
```

Las dos suites de navegador usan el Chromium de Playwright disponible en la carpeta de R1. Por defecto apuntan al puerto 5204. Para un servidor de vista previa ya iniciado, se puede fijar `R1_TABLERO_URL` en la sesión de pruebas. `R1_TABLERO_REPORTE` permite guardar el resultado estructurado de la suite exhaustiva.


