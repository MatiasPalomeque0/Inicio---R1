# Punto 4 — Lista de tareas

Tablero propio de R1 con estados pendiente, en proceso y completada. Las estadísticas y las próximas entregas se calculan desde el array de tareas de React. La búsqueda ignora mayúsculas y tildes. Desde una próxima entrega se puede enfocar su tarjeta aunque haya filtros activos.

## Crear y guardar

El título admite hasta 100 caracteres y requiere una letra o un número. La descripción admite hasta 500 caracteres y saltos de línea. El formulario valida prioridad, estado y fechas de calendario. Las tareas activas duplicadas se comparan por título, descripción y entrega. El estado de una tarea se puede cambiar desde su tarjeta.

El tablero versión 1 se guarda en `r1-punto4-tablero-v1`. Lee la clave anterior `r1-punto4-tareas` cuando todavía no existe una versión guardada del tablero. Conserva los IDs y el estado. La prioridad migrada es media y las fechas que la versión anterior no registraba permanecen vacías. Si un título anterior excede el límite actual o solo contiene símbolos, la descripción conserva el texto anterior y se usa un título válido. La clave anterior queda intacta.

La confirmación visual de éxito aparece después de guardar. Si el navegador rechaza la escritura, sigue visible la versión anterior. Si los datos no se pueden leer completos, el guardado queda suspendido para preservarlos. Las pestañas del mismo origen sincronizan el tablero. Si la tarea que estás editando cambió en otra pestaña, el formulario conserva el borrador y pide revisar la versión actual.

## Archivos de tareas

Descargar genera `tareas.json` con todas las tareas, la versión de formato y la fecha de exportación. Cargar acepta JSON de hasta 5 MB. El archivo se valida completo antes de abrir la vista previa. Combinar omite coincidencias y resuelve colisiones de ID. El reemplazo explícito guarda una copia en una clave única con prefijo `r1-punto4-respaldo-`. Un archivo externo con duplicados activos puede combinarse, omitiendo las repeticiones. Una copia guardada en el mismo perfil puede restaurarse con todos sus datos, incluidos duplicados históricos. El diálogo avisa antes del reemplazo.

## Ejecutar y verificar

```powershell
npm.cmd run dev -- --host localhost --port 5204 --strictPort
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test
npm.cmd run build
npm.cmd run audit:browser
node.exe scripts/punto4-auditoria-exhaustiva.mjs
```

La auditoría usa el Chromium local de Playwright con el servidor en `http://localhost:5204/`, contextos aislados y archivos sintéticos. Los resultados previos permanecen en `evidencias/lista-tareas`. La auditoría del 9 de diciembre de 2026 y sus evidencias están enlazadas en [AUDITORIA_PUNTO4.md](AUDITORIA_PUNTO4.md).

