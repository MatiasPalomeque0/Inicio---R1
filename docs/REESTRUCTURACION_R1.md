# Registro de reestructuración de R1

Fecha: 2 de noviembre de 2026.

## Estado anterior

R1 estaba integrado en `Frontend/` como una sola aplicación React con TypeScript, React Router, gestores avanzados de listas y tarjetas, y una portada que reunía los cinco ejercicios.

## Estado nuevo

Se crearon cinco proyectos independientes:

- `Punto1-HolaMundo/`
- `Punto2-TarjetaPresentacion/`
- `Punto3-Contador/`
- `Punto4-ListaTareas/`
- `Punto5-Formulario/`

Cada uno tiene su propio `package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.json`, ESLint, Vitest, `src/` y README.

## Decisiones técnicas

- Se eliminó la dependencia conceptual de React Router en los proyectos nuevos.
- Se conservaron Props, `useState`, formularios controlados y validaciones.
- Se simplificaron los gestores avanzados para que cada punto sea defendible frente al profesor.
- Se mantuvieron los estilos responsive y el modo claro/oscuro de forma proporcional.
- No se agregó backend ni base de datos.
- `Frontend/`, `Backend/` y `versiones/` originales se conservaron.

## Respaldo

Antes de crear los proyectos se generó:

`versiones/respaldo_pre_reestructuracion_2026-11-01_23-42.zip`

Se verificó que contiene el Frontend original, Backend, documentación y snapshots históricos, y que no contiene `node_modules` ni `dist`.

## Verificación de implementación

Los cinco proyectos ejecutaron correctamente `npm ci`, `npm run typecheck`, `npm run lint`, `npm run test` y `npm run build`. El punto 4 tuvo una expectativa de test incorrecta durante la primera ejecución; se corrigió el test para coincidir con el mensaje real de validación y se repitieron sus cuatro verificaciones con resultado satisfactorio.

La comprobación HTTP de desarrollo respondió `200` en los cinco proyectos, utilizando los puertos 5171 a 5175, y luego los servidores fueron detenidos.

La auditoría de producción (`npm audit --omit=dev`) reportó 0 vulnerabilidades en los cinco proyectos. La auditoría completa detectó 12 avisos moderados únicamente en dependencias de desarrollo relacionadas con ESLint/minimatch; no afectan al bundle de producción, pero quedan registrados como pendiente de mantenimiento del toolchain. No se aplicó `npm audit fix --force` ni una actualización incompatible.

### Aceptación provisional de dependencias

Se acepta provisionalmente este riesgo de mantenimiento porque:

- las cinco auditorías de producción reportan 0 vulnerabilidades;
- no existen avisos altos ni críticos;
- las 12 alertas pertenecen al entorno de desarrollo y no al código distribuido;
- `npm audit fix --dry-run` no ofrece una actualización compatible segura;
- la solución sugerida implica degradar `typescript-eslint` y `eslint-plugin-react-refresh` no tiene corrección disponible.

La aceptación no elimina las alertas: deben revisarse nuevamente si ESLint, TypeScript ESLint o minimatch publican una actualización compatible.

## Auditoría final de R1

Fecha: 2 de noviembre de 2026.

- Se ampliaron las pruebas automatizadas a 2 por proyecto: 10 tests en total, todos aprobados.
- Se repitieron `npm run typecheck`, `npm run lint` y `npm run build` en los cinco proyectos, sin errores.
- Se verificó el arranque HTTP de desarrollo de los cinco proyectos con respuesta `200`.
- Se ejecutó Playwright 1.55.0 con Chromium local en 50 combinaciones: cinco proyectos, cinco resoluciones y dos temas. Se generaron capturas en `evidencias/visual-r1/`.
- El navegador no detectó overflow horizontal, errores de consola, errores de página ni recursos fallidos. Las cinco baterías funcionales de navegador pasaron: texto del Punto 1, Props e imagen, contador negativo, tareas y formulario validado.
- La navegación mediante teclado fue recorrida con `Tab` en cada combinación; todos los proyectos expusieron sus controles interactivos al foco.
- La primera medición de contraste produjo cinco falsos positivos porque se realizó a los 50 ms del cambio de tema, dentro de una transición CSS de 180 ms. Al esperar 250 ms, Chromium reportó relaciones estables de 13.53:1 y 10.01:1 para texto y fondo del estilo clásico oscuro del Punto 1; ambas cumplen WCAG AA (mínimo 4.5:1). La repetición final quedó en 0 advertencias.

## Simplificación definitiva de alcance

Fecha: 2 de noviembre de 2026.

- Punto 1 conserva solo el mensaje `Hola, mundo!` y sus estilos CSS responsive, sin botones ni estado de selección.
- Punto 2 conserva únicamente nombre, apellido, profesión e imagen recibidos mediante Props tipadas.
- Punto 3 conserva únicamente incrementar y decrementar, con `useState<number>(0)`.
- Punto 4 conserva alta, marcado, desmarcado y validación; no incluye eliminación ni estadísticas.
- Punto 5 utiliza `FormularioNombre.tsx`, input controlado, validación y el mensaje `¡Bienvenido, [nombre]!`.
- Los cinco proyectos incluyen `ThemeToggle.tsx` y `ScrollToTop.tsx`; el tema toma `prefers-color-scheme` como valor inicial y guarda la preferencia por proyecto.
- Se eliminaron imports, estados, handlers, estilos, tests y documentación correspondientes a funcionalidades fuera de alcance.

## Controles flotantes y experimentación CSS

- Se incorporó un botón accesible de sol/luna en cada proyecto, con `localStorage` independiente y estilos para tema claro y oscuro.
- Se incorporó un botón de retorno que permanece oculto sin más de 250 píxeles de desplazamiento y respeta `prefers-reduced-motion`.
- El Punto 1 recuperó exclusivamente la experimentación educativa con propiedades CSS permitidas: color, fondo, tamaño, familia, alineación y estilo visual.
- La suite actual tiene 3 tests por proyecto, 15 en total, incluyendo tema y controles flotantes.

## Corrección responsive del Punto 1

- Se corrigió el ancho mínimo de la vista previa y del título editable con `min-width: 0`, `max-width: 100%` y `overflow-wrap: anywhere`.
- Se verificaron 729 combinaciones permitidas del editor en 320×568 sin desbordamiento horizontal.
- Playwright inspeccionó overflow horizontal por elemento y ejecutó 80 capturas en ocho resoluciones y dos temas.
- La medición final reportó cero overflow, cero errores de navegador, cero recursos fallidos y cero fallos funcionales.

## Corrección de distribución del título

- Se reemplazó `overflow-wrap: anywhere` por saltos naturales entre palabras y `word-break: normal`.
- Se ajustó el tamaño máximo responsive para que `Hola, mundo!` nunca corte una palabra, incluso con `grande`, `serif` y el estilo resaltado.
- Se quitaron únicamente las transiciones de propiedades de layout (`font-size` y `font-family`); se conservaron las transiciones visuales.

## ABML del Punto 2

Fecha: 2 de noviembre de 2026.

- El Punto 2 evolucionó de una tarjeta estática a un gestor ABML independiente, sin modificar los otros cuatro proyectos.
- `GestorTarjetas` coordina el flujo; `FormularioTarjeta`, `TarjetasListado` y `TarjetaPresentacion` separan responsabilidades.
- `useTarjetas` concentra el estado React y las mutaciones inmutables.
- `tarjetasValidation.ts` valida campos, URLs seguras, tipos de imagen y el límite de archivos locales.
- `tarjetasStorage.ts` valida la información persistida y maneja errores de lectura o cuota de `localStorage`.
- La baja usa un diálogo de confirmación accesible y la edición conserva el registro original si se cancela.
- Se actualizaron el README del Punto 2, el README general, el CHANGELOG y la auditoría funcional de Playwright.

### Auditoría integral del ABML

- Se agregó `tools/punto2-abml-audit.mjs`, que utiliza un contexto Playwright aislado para no tocar el almacenamiento real del navegador.
- Las 34 verificaciones funcionales quedaron aprobadas: 34/34.
- Se aprobaron además nombres extensos y caracteres especiales, imágenes que no cargan, datos corruptos en `localStorage`, IDs únicos y doble confirmación.
- Se generaron 12 capturas del Punto 2 en seis resoluciones y dos temas, sin overflow, errores de consola ni recursos fallidos.
- Se detectó y corrigió el doble envío accidental del formulario y se agregó un fallback accesible para imágenes rotas.
