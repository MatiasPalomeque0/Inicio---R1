# Auditoría de validaciones del gestor de listas y tareas

Fecha de la auditoría: 20/10/2026.

Esta matriz documenta el módulo activo ubicado en `Frontend/src/components/ejercicios/ListaTareas/manager`. Sus resultados corresponden a la versión verificada antes de retirar Vitest, React Testing Library y Playwright para la entrega. La auditoría de este módulo no modificó los otros ejercicios ni los snapshots históricos.

## Política de datos

- Los nombres de listas y títulos de tareas se recortan y comprimen internamente los espacios consecutivos.
- La comparación de duplicados ignora mayúsculas, espacios y acentos (`Café`, ` cafe ` y `CAFE` son equivalentes).
- Los saltos de línea y caracteres de control se rechazan en nombres de listas y títulos de tareas.
- Una lista admite hasta 60 caracteres de nombre y 240 de descripción.
- Una tarea admite hasta 100 caracteres de título y 1000 de descripción.
- La fecha límite es opcional, usa el calendario local `YYYY-MM-DD` y no acepta días imposibles. Las fechas pasadas requieren confirmación en la interfaz.
- Dentro de una lista solo puede existir una tarea pendiente por título normalizado. Las tareas completadas pueden repetir título; reabrirlas vuelve a comprobar el conflicto.
- La recuperación de almacenamiento conserva registros válidos, repara valores recuperables y respalda el JSON original cuando detecta corrupción.

## Matriz ejecutada

| ID | Validación | Resultado esperado | Resultado obtenido | Estado |
|---|---|---|---|---|
| VAL-001 | Crear lista vacía | Rechazar | Se informa que el nombre es obligatorio | Aprobada |
| VAL-002 | Crear lista con espacios | Rechazar | Se informa que el nombre es obligatorio | Aprobada |
| VAL-003 | Recortar nombre de lista | Guardar forma normalizada | Los espacios externos se eliminan | Aprobada |
| VAL-004 | Comprimir espacios internos de lista | Guardar forma normalizada | Los espacios consecutivos se comprimen | Aprobada |
| VAL-005 | Nombre de lista duplicado | Rechazar | Se rechaza sin distinguir mayúsculas ni espacios | Aprobada |
| VAL-006 | Nombre de lista duplicado con acento diferente | Rechazar según política | `Café` y `cafe` colisionan | Aprobada |
| VAL-007 | Nombre de lista de 60 caracteres | Permitir | El límite se acepta | Aprobada |
| VAL-008 | Nombre de lista de 61 caracteres | Rechazar | Se informa el límite de 60 | Aprobada |
| VAL-009 | Nombre de lista con salto de línea/control | Rechazar | Se informa que no está permitido | Aprobada |
| VAL-010 | Editar lista con nombre propio | Permitir | El propio ID se excluye de duplicados | Aprobada |
| VAL-011 | Editar lista con nombre usado | Rechazar | La otra lista permanece intacta | Aprobada |
| VAL-012 | Editar solo descripción | Permitir | El nombre y las tareas se conservan | Aprobada |
| VAL-013 | Editar solo color | Permitir | La lista conserva sus tareas | Aprobada |
| VAL-014 | Guardar lista sin cambios | No crear mutación | `updatedAt` no cambia | Aprobada |
| VAL-015 | Doble envío de creación de lista | Crear una sola lista | El bloqueo de envío y la referencia síncrona evitan duplicados | Aprobada |
| VAL-016 | Eliminar lista inexistente | No modificar datos | Se devuelve error controlado | Aprobada |
| VAL-017 | Eliminar lista vacía | Eliminar solo la seleccionada | La lista desaparece tras confirmación | Aprobada |
| VAL-018 | Eliminar lista con tareas | Confirmar cantidad y eliminar solo esa lista | El mensaje incluye la cantidad y no afecta otras listas | Aprobada |
| VAL-019 | Cancelar eliminación de lista | Conservar datos | La confirmación cancelada no muta el estado | Aprobada |
| VAL-020 | Crear tarea sin título | Rechazar | Se informa que el título es obligatorio | Aprobada |
| VAL-021 | Crear tarea con espacios | Rechazar | Se rechaza el título vacío normalizado | Aprobada |
| VAL-022 | Recortar y comprimir título | Guardar forma normalizada | El título almacenado queda canónico | Aprobada |
| VAL-023 | Título de 100 caracteres | Permitir | El límite se acepta | Aprobada |
| VAL-024 | Título de 101 caracteres | Rechazar | Se informa el límite de 100 | Aprobada |
| VAL-025 | Descripción de 1001 caracteres | Rechazar | Se informa el límite de 1000 | Aprobada |
| VAL-026 | Título con salto de línea/control | Rechazar | Se informa que no está permitido | Aprobada |
| VAL-027 | Emoji, Unicode y acentos | Permitir como texto | La normalización conserva contenido válido | Aprobada |
| VAL-028 | Prioridad inexistente | Rechazar | Solo se admiten `low`, `medium` y `high` | Aprobada |
| VAL-029 | Fecha límite vacía | Permitir | Se representa como `null` | Aprobada |
| VAL-030 | Fecha límite válida | Permitir | Se conserva `YYYY-MM-DD` | Aprobada |
| VAL-031 | Fecha `31/02` | Rechazar | El validador comprueba el calendario real | Aprobada |
| VAL-032 | Año bisiesto | Permitir si corresponde | `2024-02-29` se acepta | Aprobada |
| VAL-033 | Fecha pasada | Requerir confirmación | La UI bloquea el guardado hasta confirmar | Aprobada |
| VAL-034 | Tarea nueva | Comenzar pendiente | Se crea con `completed: false` y `completedAt: null` | Aprobada |
| VAL-035 | Duplicado pendiente en la misma lista | Rechazar | Se aplica la función centralizada `hasPendingDuplicate` | Aprobada |
| VAL-036 | Duplicado con espacios/mayúsculas/acento | Rechazar | La comparación es canónica | Aprobada |
| VAL-037 | Mismo título en otra lista | Permitir | La regla se limita a la lista actual | Aprobada |
| VAL-038 | Mismo título cuando la anterior está completada | Permitir | Se permite la segunda tarea pendiente | Aprobada |
| VAL-039 | Editar tarea pendiente a duplicado pendiente | Rechazar | La tarea original no se modifica | Aprobada |
| VAL-040 | Editar tarea completada a título de pendiente | Permitir | La tarea sigue completada | Aprobada |
| VAL-041 | Editar tarea sin cambios | No actualizar `updatedAt` | No se produce mutación innecesaria | Aprobada |
| VAL-042 | Editar tarea inexistente | No modificar datos | Se devuelve error controlado | Aprobada |
| VAL-043 | Completar tarea pendiente | Cambiar una sola tarea | Se actualizan estado, `completedAt` y contadores | Aprobada |
| VAL-044 | Completar tarea ya completada | Operación idempotente | No se genera una nueva actualización | Aprobada |
| VAL-045 | Reabrir tarea completada | Permitir si no hay conflicto | Se borra `completedAt` y vuelve a pendiente | Aprobada |
| VAL-046 | Reabrir con duplicado pendiente | Rechazar | Nunca quedan dos pendientes equivalentes | Aprobada |
| VAL-047 | Reabrir tarea ya pendiente | Operación idempotente | No se modifica el registro | Aprobada |
| VAL-048 | Doble envío de creación de tarea | Crear una sola tarea | El formulario y el contexto bloquean la repetición | Aprobada |
| VAL-049 | Eliminar tarea por ID | Eliminar solo la seleccionada | Los índices visuales no participan | Aprobada |
| VAL-050 | Eliminar tarea inexistente o repetida | No afectar otras tareas | Se devuelve error/no-op controlado | Aprobada |
| VAL-051 | Limpiar completadas | Eliminar solo completadas | Las pendientes permanecen | Aprobada |
| VAL-052 | Filtro pendientes/completadas/vencidas | Cambiar solo la vista | El almacenamiento no se altera | Aprobada |
| VAL-053 | Búsqueda normalizada | Encontrar coincidencias equivalentes | Ignora espacios, mayúsculas y acentos | Aprobada |
| VAL-054 | Búsqueda sin resultados | Mostrar estado vacío | Se muestra “No hay tareas que coincidan” | Aprobada |
| VAL-055 | Orden por título/prioridad/fecha | Ordenar copia visible | El arreglo original no se reordena | Aprobada |
| VAL-056 | Estadísticas de lista vacía | Mostrar cero y 0 % | No hay división por cero ni `NaN` | Aprobada |
| VAL-057 | Estadísticas por lista y generales después de completar | Recalcular progreso en ambos niveles | El porcentaje queda entre 0 y 100 y suma todas las listas | Aprobada |
| VAL-058 | Tarea vencida completada | No contar como vencida | `isOverdue` exige estado pendiente | Aprobada |
| VAL-059 | Persistir creación y estados | Recuperar propiedades | IDs, fechas, prioridad y completado sobreviven a recarga | Aprobada |
| VAL-060 | JSON inválido | No bloquear la aplicación | Se muestra aviso y se conserva respaldo | Aprobada |
| VAL-061 | Registro inválido junto a uno válido | Conservar el válido | Se descarta solo el registro inválido | Aprobada |
| VAL-062 | IDs duplicados en almacenamiento | Reparar unicidad | Se genera ID nuevo sin perder el registro recuperable | Aprobada |
| VAL-063 | Títulos pendientes duplicados en almacenamiento | Evitar estado contradictorio | Se conserva una sola pendiente | Aprobada |
| VAL-064 | Fecha imposible en almacenamiento | No usarla como fecha real | Se convierte en fecha vacía y se avisa | Aprobada |
| VAL-065 | Lectura/escritura bloqueada | No afirmar persistencia | Se informa el fallo de almacenamiento | Aprobada |
| VAL-066 | Actualización desde otra pestaña | Sincronizar cuando es posible | El evento `storage` actualiza la vista | Aprobada |
| VAL-067 | Datos externos con nombres duplicados | Mantener la regla de unicidad | Se conserva la primera lista y se descarta el duplicado | Aprobada |
| VAL-068 | HTML/JavaScript en títulos | Mostrar texto literal | React escapa el contenido y no se usa `dangerouslySetInnerHTML` | Aprobada |
| VAL-069 | Parámetro de ruta inexistente | Mostrar pantalla controlada | No se produce excepción ni acceso a datos ajenos | Aprobada |
| VAL-070 | Cancelar formularios | Volver sin mutar | Las rutas de cancelar no guardan datos | Aprobada |
| VAL-071 | Recargar durante edición | Advertir cambios locales | Se registra listener `beforeunload` mientras el formulario está sucio | Aprobada |
| VAL-072 | Navegación responsive del gestor | Sin overflow horizontal | Playwright verifica 320, 375, 768, 1024 y 1920 px | Aprobada |

## Resultados reales

- Pruebas unitarias/integración Vitest de la auditoría histórica de listas/tareas: **101 aprobadas, 0 fallidas**, en 9 archivos. La suite global posterior agregó 16 pruebas del gestor de tarjetas, 6 del contador, 6 del formulario, 8 del laboratorio CSS y 3 pruebas de conflicto entre pestañas; la suite final queda en 139/139.
- Pruebas E2E Playwright: **36 aprobadas, 0 fallidas**: 18 escenarios ejecutados en Chromium de escritorio y perfil móvil.
- TypeScript: **aprobado** (`npm run typecheck`).
- ESLint: **aprobado** (`npm run lint`).
- Build de producción: **aprobado** (`npm run build`).
- Pruebas no ejecutadas: no se ejecutaron Firefox/WebKit ni una prueba real de cuota llena del navegador; el fallo de escritura se cubre mediante simulación controlada de `localStorage`.

## Correcciones realizadas

- Validación real de fechas calendario, incluyendo meses, años y bisiestos.
- Política de comparación insensible a acentos documentada y centralizada.
- Rechazo de saltos de línea y caracteres de control en identificadores visibles.
- Protección contra envíos dobles y actualización síncrona de la referencia de estado.
- Operaciones idempotentes para completar, reabrir sin cambios, editar sin cambios y limpiar sin completadas.
- Recuperación parcial de almacenamiento: los registros válidos se conservan, los inválidos se descartan o reparan de forma acotada y el JSON original se respalda.
- Reparación de IDs duplicados y eliminación de duplicados pendientes introducidos externamente.
- Sincronización entre pestañas mediante el evento `storage`, con aviso si hay cambios locales pendientes.
- Advertencia de `beforeunload` en formularios con cambios sin guardar.
- Errores de campo enlazados con `aria-describedby` y `role="alert"`.

## Limitaciones pendientes

- La persistencia sigue siendo local al navegador; no hay sincronización entre dispositivos ni Backend, porque no existe ese requisito para el módulo.
- No se ejecutaron motores Firefox/WebKit en esta auditoría.
- Una cuota de almacenamiento realmente agotada depende de las políticas del navegador; se verificó el manejo de la excepción mediante mock.
- Un conflicto complejo de edición concurrente entre dos pestañas se detecta y se avisa, pero no se implementa resolución automática campo por campo.

## Archivos modificados

- `Frontend/src/components/ejercicios/ListaTareas/manager/rules.ts`
- `Frontend/src/components/ejercicios/ListaTareas/manager/storage.ts`
- `Frontend/src/components/ejercicios/ListaTareas/manager/TaskManagerContext.tsx`
- `Frontend/src/components/ejercicios/ListaTareas/manager/pages/ListaFormPage.tsx`
- `Frontend/src/components/ejercicios/ListaTareas/manager/pages/TareaFormPage.tsx`
- `Frontend/src/components/ejercicios/ListaTareas/manager/rules.test.ts`
- `Frontend/src/components/ejercicios/ListaTareas/manager/storage.test.ts`
- `Frontend/src/components/ejercicios/ListaTareas/manager/TaskManager.test.tsx`
- `Frontend/src/components/ejercicios/ListaTareas/manager/TaskManagerActions.test.tsx`
- `Frontend/src/components/ejercicios/ListaTareas/manager/TaskManagerLayout.tsx`
- `Frontend/tests/e2e/app.spec.ts`
- `docs/VALIDACIONES_TAREAS.md`
