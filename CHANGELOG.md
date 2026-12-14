# Changelog

## 2026-11-03

### Correcciones finales de contraste y cobertura visual

- Se agregó `--r1-accent-text` al Punto 2 para separar los acentos decorativos de los textos pequeños.
- Las etiquetas `Alta`, `Listado`, `Props en React` y el identificador superior del ejercicio ahora cumplen WCAG AA en claro y oscuro.
- Se incorporó la resolución `2560 × 1440` al auditor Playwright del Punto 3, completando 16 escenarios visuales: ocho resoluciones por dos temas.
- No se modificaron las funcionalidades ABML, la lógica del contador, R2 ni los snapshots históricos.

## 2026-11-03

### Ajuste final de consistencia visual y contraste

- Se reemplazaron las reglas violetas heredadas de `ThemeToggle.css` por tokens visuales de R1 en los cinco proyectos.
- Se normalizaron las superficies oscuras y los estilos de tarjetas, formularios, tareas, contador y controles flotantes.
- Se agregó `--r1-accent-action` para que los botones terracota cumplan contraste WCAG AA.
- Se hizo reproducible la verificación de desplazamiento del Punto 3 y se estabilizó el redimensionado a 320 px del auditor del Punto 5.
- Las correcciones fueron exclusivamente visuales y de auditoría; no se modificó la lógica de negocio ni R2.

## 2026-11-03

### Identidad visual unificada de R1

- Se unificaron los cinco proyectos con una paleta propia de R1 basada en arena, verde bosque y terracota.
- Se reemplazó visualmente la paleta violeta/azul anterior sin modificar la lógica de los ejercicios.
- Se normalizaron tipografía, superficies, bordes, sombras, foco, estados y controles flotantes en claro y oscuro.
- Se documentó la comparación con R2; R2 no fue modificado.
- Se agregó `docs/DISENO_R1.md` con los tokens y criterios visuales.

## 2026-11-03

### Auditoría definitiva de las 37 verificaciones del Punto 4

- Se reemplazó la auditoría funcional agrupada por 37 comprobaciones Playwright numeradas, con evidencia individual para alta, baja, modificación, listado, completar/reabrir y almacenamiento.
- Se agregaron pruebas de límites para 1, 120 y 121 caracteres, espacios extremos y consecutivos, Unicode, emojis, descripciones repetidas, 100 y 500 tareas, IDs únicos y recuperación parcial.
- Se corrigió el respaldo de JSON sintácticamente corrupto antes de continuar la sesión, sin sobrescribirlo silenciosamente.
- Se aclaró el mensaje de validación para entradas compuestas solo por espacios y se actualizaron las expectativas unitarias.
- Resultado registrado: 37/37 verificaciones ABML aprobadas, 7/7 límites aprobados, 16/16 escenarios visuales aprobados, sin errores de consola ni recursos fallidos.
- Se mantuvo la clave exclusiva `r1-punto4-tareas` y no se modificaron R2, otros puntos ni snapshots históricos.

## 2026-11-03

### ABML completo del Punto 4

- Se incorporó alta, baja con confirmación, modificación con cancelación, listado y persistencia local de tareas.
- Se conservaron `useState<Tarea[]>`, completar/reabrir, IDs estables y actualizaciones inmutables.
- Se centralizaron validaciones de espacios, Unicode y límite de 120 caracteres.
- Se validan datos recuperados, se respaldan registros corruptos y se informan errores de lectura o escritura de `localStorage`.
- Se mantuvo una clave exclusiva de R1: `r1-punto4-tareas`; no se usan datos ni claves de R2.
- Se agregaron `EditarTareaForm.tsx`, `ConfirmarEliminacion.tsx`, `storage.ts` y `validation.ts` para separar responsabilidades.
- Se ampliaron los tests del Punto 4 a 13 casos y la auditoría Playwright a 11 comprobaciones funcionales y 16 escenarios visuales.
- No se agregaron filtros, búsquedas, prioridades, fechas, estadísticas, backend ni base de datos.

## 2026-11-02

### Auditoría integral del Punto 3 — Contador

- Se ajustó el panel del contador para aprovechar mejor la pantalla sin tamaños exagerados ni scroll interno innecesario.
- Se agregó una clase para adaptar visualmente valores de más de seis cifras sin alterar la lógica ni imponer límites.
- Se mejoró la legibilidad del valor con `line-height: 1.1` y se expuso como región viva con `role="status"` y `aria-live="polite"`.
- Se ampliaron los tests Vitest a 5 casos: valor inicial y alcance, incremento/decremento y negativos, pulsaciones consecutivas, tema/persistencia y retorno arriba.
- Se creó `tools/punto3-contador-audit.mjs` para comprobar Chromium en 8 resoluciones y ambos temas, con medición de layout, overflow, foco, teclado, consola y recursos.
- La auditoría generó 16 capturas en `evidencias/contador-punto3/`: 16/16 combinaciones visuales y 8/8 comprobaciones funcionales aprobadas. El retorno arriba se verificó con una altura temporal exclusiva del contexto aislado de Playwright y el producto real conserva el botón oculto cuando no puede desplazarse.
- Se midieron colores computados de textos y controles en claro y oscuro: el mínimo fue 5.70:1, por encima del mínimo WCAG AA para texto normal.
- `npm audit` mantiene 12 alertas moderadas únicamente en herramientas de desarrollo; no hay vulnerabilidades de producción, altas ni críticas. No se utilizó `npm audit fix --force`.

## 2026-11-02

### ABML del Punto 2

- Se incorporó el alta de tarjetas mediante un formulario controlado y validado.
- Se agregó listado responsive con estado vacío y tarjeta reutilizable mediante Props tipadas.
- Se agregó modificación con cancelación y baja con diálogo de confirmación.
- Se centralizaron tipos, validaciones de imágenes, generación de identificadores y persistencia en `localStorage`.
- Se validan datos recuperados y se informa si la cuota de almacenamiento impide guardar un cambio.
- Se ampliaron los tests del Punto 2 para cubrir creación, validaciones, edición, cancelación, eliminación, persistencia y tema.
- Se actualizó la auditoría Playwright para comprobar el flujo ABML en navegador.
- Se bloqueó el doble envío inmediato del formulario y se agregó un fallback accesible para imágenes que no cargan.
- Se ejecutaron 34 verificaciones ABML, 4 pruebas de robustez y 12 combinaciones visuales aisladas; todas quedaron aprobadas.
- La auditoría general de Playwright quedó en 80 capturas, 0 overflow, 0 errores de navegador, 0 recursos fallidos y 0 advertencias de contraste.

## 2026-11-02

### Corrección responsive del diseño del Punto 2

- Se redujo la escala tipográfica de nombres y profesiones para evitar tarjetas desproporcionadas.
- Se reorganizó el listado en columnas fluidas en escritorio y tarjetas verticales en tablet y celular.
- Se agregó `min-width: 0` al contenido para controlar nombres extensos sin overflow.
- Se cambiaron las imágenes a `object-fit: contain`, conservando proporciones y reduciendo recortes.
- Se compactaron espaciados, tarjetas y botones sin modificar la lógica ABML.
- Playwright volvió a verificar nombres de distintas longitudes, imágenes, botones, temas y las seis resoluciones.
- La batería visual se amplió a 320, 360, 390, 768, 1024, 1366, 1920 y 2560 px en ambos temas.

## 2026-11-02

### Corrección de distribución de palabras en Hola Mundo

- Se eliminó `overflow-wrap: anywhere` del título para evitar cortes dentro de palabras.
- Se ajustó la opción `grande` a `clamp(3rem, 8vw, 8rem)`.
- Se conservaron saltos naturales entre palabras, centrado y todas las opciones del editor.
- Se evitó animar `font-size` y `font-family` porque son propiedades que modifican el layout durante un cambio de viewport.
- Playwright ahora verifica palabras completas y overflow interno en las seis resoluciones solicitadas.

## 2026-11-02

### Corrección responsive del Punto 1

- Se corrigió el desbordamiento horizontal producido por el ancho mínimo de la vista previa cuando se elegía el tamaño de fuente grande.
- Se agregaron `min-width: 0`, `max-width: 100%` y saltos de línea seguros al editor CSS y al texto `Hola, mundo!`.
- Se verificaron 729 combinaciones de opciones del editor en 320 px sin overflow horizontal.
- Se amplió Playwright a ocho resoluciones, incluyendo 320×568, 360×640 y 375×667, y se agregó inspección de overflow por elemento.
- Se comprobó que `ThemeToggle` es visible, fijo, accesible, está dentro del viewport y no se superpone con `ScrollToTop`.

## 2026-11-02

### Controles flotantes y experimentación CSS

- Se agregó `ThemeToggle.tsx` en cada proyecto, con iconos de sol y luna, etiqueta accesible y preferencia independiente en `localStorage`.
- Se agregó `ScrollToTop.tsx` en cada proyecto; permanece oculto sin desplazamiento suficiente, respeta `prefers-reduced-motion` y se ubica sobre el control de tema.
- Se mantuvo `prefers-color-scheme` como valor inicial cuando no existe una preferencia guardada.
- El Punto 1 incorporó un panel limitado a propiedades CSS educativas: color, fondo, tamaño, familia tipográfica, alineación y estilo visual.
- Se actualizaron pruebas unitarias, auditoría Playwright, README y estilos de los cinco proyectos.

## 2026-11-02

### Simplificación definitiva de alcance

- Se eliminó la interacción de estilos del Punto 1; quedó únicamente el componente `HolaMundo` con CSS responsive.
- Se retiraron ubicación y tecnologías adicionales de la tarjeta, conservando Props tipadas, profesión e imagen.
- Se eliminó el reinicio del contador y se tipó explícitamente `useState<number>(0)`.
- Se retiraron eliminación y estadísticas de la lista de tareas; se conservaron alta, completar, desmarcar y validación.
- Se renombró `FormularioSimple.tsx` a `FormularioNombre.tsx` y se corrigió el mensaje a `¡Bienvenido, [nombre]!`.
- Se eliminó `ThemeToggle` de los cinco proyectos y el modo oscuro pasó a depender de `prefers-color-scheme`.
- Se actualizaron tests y README para reflejar exclusivamente la consigna vigente.

## 2026-11-01

### Reestructuración integral autorizada

- Se creó el respaldo `versiones/respaldo_pre_reestructuracion_2026-11-01_23-42.zip` sin `node_modules` ni `dist`.
- Se crearon cinco proyectos React + TypeScript + Vite independientes.
- Cada punto incorporó su propio `package.json`, lockfile, configuración, código, pruebas automatizadas y README.
- Se simplificaron las funcionalidades avanzadas de la aplicación integrada para conservar únicamente lo útil para la consigna original.
- Se mantuvieron `Frontend/`, `Backend/` y los snapshots históricos sin eliminarlos ni sobrescribirlos.
- Los cinco proyectos pasaron `npm ci`, TypeScript, ESLint, pruebas y build; el test del punto 4 requirió corregir una expectativa textual.

## 2026-10-20

### Auditoría final

- Se corrigió la navegación del navbar hacia secciones con hash: ahora React Router desplaza realmente al destino, conserva `aria-current` y funciona también al volver desde rutas internas.
- Se protegieron los formularios de edición de listas, tareas y tarjetas frente a cambios recibidos desde otra pestaña: el borrador local se conserva, se informa el conflicto y se bloquea el guardado silencioso sobre datos desactualizados.
- Se agregaron 3 pruebas de conflicto entre pestañas; la suite funcional actual queda en 139 pruebas aprobadas.
- Se ejecutó `npm audit` y `npm audit --omit=dev`: 0 vulnerabilidades detectadas.
- Se creó `docs/AUDITORIA_FINAL_R1.md` con inventario, problemas reproducibles, cobertura, limitaciones y estado final.

### Preparación de entrega

- Se atomizó el contexto del gestor de listas: `TaskManagerContext.tsx` coordina React y persistencia, mientras `taskManagerMutations.ts` concentra las mutaciones puras de negocio.
- Se documentaron en español los puntos de entrada, modelos, reglas, persistencia, gestores y componentes principales.
- Antes de retirar testing se ejecutaron 139/139 pruebas Vitest, 94/94 pruebas Playwright, TypeScript, ESLint, build y auditoría npm sin fallos. Playwright se ejecutó contra un servidor aislado de R1 porque el puerto 5173 estaba ocupado por otra aplicación.
- Se retiraron los tests, fixtures/configuraciones y dependencias exclusivas de testing de la versión de entrega. Los resultados anteriores quedaron documentados en `docs/REVISION_ENTREGA_R1.md`.
- Se ejecutó `npm ci` con el lock final: 179 paquetes auditados, 0 vulnerabilidades. Después de la limpieza pasaron TypeScript, ESLint, build, `npm audit`, `npm audit --omit=dev` y smoke HTTP de las rutas principales.
- Se ajustaron `.gitignore`, README y documentación para no incluir `node_modules`, `dist`, coberturas, reportes ni artefactos temporales.

### Añadido

- Configuración desplegable del contador con estado local, atributos ARIA, transición responsive y confirmación al aplicar.
- Validación centralizada de enteros, rangos y valores finitos del contador, con descarte de cambios pendientes al cerrar y cobertura de límites que ajustan el resultado sin sobrepasarlos.
- 6 pruebas Vitest/RTL y 5 escenarios E2E adicionales para el contador, ejecutados en Chromium de escritorio y perfil móvil, incluyendo teclado, responsive, consola y contraste oscuro.
- Formulario simple del ejercicio 5 reorganizado en vista inicial y confirmación, con nombre controlado, normalización de espacios, validación Unicode, límite configurable, foco accesible y protección frente a HTML/controles.
- 6 pruebas Vitest/RTL adicionales y 4 escenarios E2E nuevos (8 ejecuciones desktop/mobile) para el formulario, incluyendo teclado, errores, seguridad, modo oscuro, responsive y consola limpia.
- Laboratorio CSS del ejercicio 1 ampliado con tipografía, paleta, grosor, alineación, estilos de texto, fondo, espaciado, transformaciones, sombras, bordes, presets y paneles desplegables.
- Generador de CSS basado en la misma configuración de la vista previa, copia al portapapeles con fallback de error y validación de rangos/valores seguros.
- 8 pruebas Vitest/RTL y 6 escenarios E2E nuevos (12 ejecuciones desktop/mobile) para el laboratorio CSS, incluyendo teclado, seguridad, responsive, tema y consola.
- Corrección visual del acceso al gestor de listas en la portada: se eliminó el estiramiento vertical innecesario, se amplió el contenedor y se ajustaron ancho, espaciado y botón para móvil.
- 1 escenario E2E adicional para validar el acceso compacto al gestor en 320, 375, 768, 1024 y 1920 px, sin overflow horizontal.
- Gestor múltiple del ejercicio 2 en `/tarjetas`, con listado responsive, creación, detalle, edición, eliminación confirmada, búsqueda y ordenamiento.
- Componente `TarjetaPresentacion` reutilizado mediante Props para cada tarjeta, con formularios accesibles, vista previa e imagen predeterminada.
- Persistencia versionada de tarjetas, recuperación parcial ante corrupción, validación de imágenes JPG/PNG/WebP y advertencias de posibles duplicados.
- 15 pruebas Vitest/RTL nuevas y 13 escenarios E2E nuevos (26 ejecuciones desktop/mobile), incluyendo persistencia de imagen y seguridad de texto.

- Migración de la versión activa de JSX/JavaScript a TypeScript/TSX.
- Configuración de TypeScript, ESLint, Vitest, React Testing Library y Playwright.
- Suite funcional de 67 pruebas identificadas por ejercicio.
- Suite E2E de 18 pruebas para navegación, tema, tareas, formulario y responsive.
- Suite final ampliada: 85 pruebas funcionales y 20 escenarios E2E (desktop/mobile).
- Controles editables completos para Hola Mundo, tarjeta y contador.
- Persistencia, filtros, búsqueda, fechas, IDs y limpieza masiva para tareas.
- Límite y validación de archivos de imagen en la tarjeta.
- Límite, limpieza y mensajes accesibles en el formulario simple.
- Documentación específica y reporte verificable.
- Gestor completo de listas y tareas con React Router y rutas de creación, edición y detalle.
- Listas múltiples con búsqueda, orden, estadísticas de progreso y eliminación confirmada.
- Tareas con descripción, prioridad, fecha límite, vencimiento, filtros combinados y reglas de duplicados pendientes.
- Persistencia versionada con migración desde `tp-react-tareas`, respaldo de JSON corrupto y manejo de errores de almacenamiento.
- 18 pruebas funcionales adicionales y E2E actualizadas para desktop y mobile.

### Corregido

- Datos inválidos de `localStorage` ya no bloquean la lista de tareas.
- Las operaciones del contador respetan límites y valores finitos.
- Los textos largos se adaptan sin desbordar las tarjetas.
- El menú responsive permite navegación por teclado y mantiene la sección activa.
- Se mejoró el contraste del modo oscuro en paneles, etiquetas y botones secundarios.
- La tarjeta de presentación deja de comprimir el nombre en resoluciones intermedias.
- Se actualizaron las herramientas de pruebas y se fijó `source-map-js` sin vulnerabilidades conocidas.
- Se corrigió la actualización de navegación activa, el desbordamiento numérico del contador y la tolerancia ante fallos de almacenamiento.
- Se evitó un conflicto de resolución de módulos provocado por nombres que solo diferían en mayúsculas en Windows.

### Auditoría del gestor de listas y tareas

- Se agregó la matriz ejecutada `docs/VALIDACIONES_TAREAS.md`.
- Se corrigió la validación de fechas calendario, incluyendo fechas imposibles y años bisiestos.
- Se centralizó la comparación de duplicados ignorando espacios, mayúsculas y acentos.
- Se bloquearon dobles envíos, se hicieron idempotentes las operaciones de estado y se evitó actualizar `updatedAt` sin cambios reales.
- La recuperación de `localStorage` ahora conserva registros válidos frente a registros corruptos, repara IDs/fechas recuperables y respalda el JSON original.
- Se agregó sincronización entre pestañas, advertencia ante cambios sin guardar y cobertura E2E de seguridad, duplicados y edición.
- La suite posterior a la auditoría queda en 101 pruebas Vitest y 36 ejecuciones Playwright.

### Estado posterior

- La ampliación del ejercicio 2 dejó la suite en 116 pruebas Vitest y 62 ejecuciones Playwright. Las mejoras posteriores del contador, la portada, el formulario y el laboratorio CSS dejan la suite en 136 pruebas Vitest y 94 ejecuciones Playwright, todas aprobadas en la última ejecución completa.
