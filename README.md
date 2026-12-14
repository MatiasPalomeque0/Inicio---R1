# R1 — Cinco proyectos independientes de React

Trabajo práctico desarrollado con React, TypeScript y Vite. Cada punto de la consigna funciona como un proyecto independiente para poder instalarlo, ejecutarlo, compilarlo y explicarlo por separado.

## Proyectos

| Proyecto | Consigna principal | Carpeta |
|---|---|---|
| Punto 1 | Hola Mundo y estilos CSS | `Punto1-HolaMundo/` |
| Punto 2 | ABML de tarjetas con Props y persistencia local | `Punto2-TarjetaPresentacion/` |
| Punto 3 | Contador con `useState` | `Punto3-Contador/` |
| Punto 4 | Lista con array en estado | `Punto4-ListaTareas/` |
| Punto 5 | Formulario controlado | `Punto5-Formulario/` |

## Ejecutar un proyecto

Cada carpeta tiene su propio `package.json` y `package-lock.json`.

```bash
cd Punto1-HolaMundo
npm ci
npm run dev
```

Para otro punto, reemplazar la carpeta por `Punto2-TarjetaPresentacion`, `Punto3-Contador`, `Punto4-ListaTareas` o `Punto5-Formulario`.

Comandos disponibles en cada proyecto:

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

## Conceptos solicitados

- Punto 1: componente React independiente y estilos CSS separados.
- Punto 2: `TarjetaPresentacion` recibe nombre, apellido, profesión e imagen mediante Props; el gestor permite alta, baja, modificación y listado con validación y `localStorage`.
- Punto 3: `useState` mantiene el valor del contador y los botones lo actualizan.
- Punto 4: `useState<Tarea[]>` almacena el array; se pueden agregar, completar y desmarcar tareas.
- Punto 5: el input es controlado por estado, se valida con `trim()` y el formulario usa `preventDefault()`.

Todos los proyectos incluyen un botón flotante accesible para alternar el tema, preferencia independiente en `localStorage`, `prefers-color-scheme` como valor inicial, un botón de volver arriba cuando existe desplazamiento, diseño responsive y foco visible.

El Punto 4 incorpora además ABML local de tareas: alta validada, baja con confirmación, modificación con cancelación, listado, completar/reabrir y persistencia validada en `localStorage` con la clave exclusiva `r1-punto4-tareas`. Su auditoría Playwright individualiza las 37 verificaciones solicitadas y agrega pruebas de límites para 100 y 500 tareas. No agrega filtros, prioridades, fechas ni estadísticas.

## Estructura

```text
R1/
├── Punto1-HolaMundo/
├── Punto2-TarjetaPresentacion/
├── Punto3-Contador/
├── Punto4-ListaTareas/
├── Punto5-Formulario/
├── Frontend/                         # estado original, conservado temporalmente
├── Backend/                          # no requerido por la consigna
├── versiones/                        # snapshots históricos preservados
├── docs/
└── README.md
```

`Frontend/` y `Backend/` originales se mantienen temporalmente por autorización del proceso de reestructuración. No participan en la ejecución de los cinco proyectos nuevos.

## Versionado y respaldo

Los snapshots históricos de `versiones/` no fueron modificados. Antes de la separación se creó:

```text
versiones/respaldo_pre_reestructuracion_2026-11-01_23-42.zip
```

El respaldo contiene el estado previo de R1 y excluye `node_modules`, `dist` y carpetas generadas.

## Backend y base de datos

No se agregó backend, API ni base de datos porque la consigna trabaja con estado local de React y no los necesita. `Backend/README.md` conserva la justificación estructural.

## Documentación relacionada

- `Punto*/README.md`: instrucciones individuales.
- `docs/REESTRUCTURACION_R1.md`: registro de la separación.
- `docs/GUIA-LECTURA.md`: documentación histórica del proyecto anterior.
- `docs/VERIFICACION.md` y otros reportes: evidencia histórica, identificada como anterior a la separación.

## Auditoría visual final

Se ejecutó una auditoría automatizada con Playwright y Chromium local sobre los cinco proyectos en 320×568, 360×640, 375×667, 360×800, 390×844, 768×1024, 1366×768 y 1920×1080, en tema claro y oscuro. Se generaron 80 capturas en `evidencias/visual-r1/`.

El informe JSON se encuentra en `evidencias/visual-r1/audit-results.json`. El script reproducible está en `tools/visual-audit.mjs` y utiliza un entorno aislado ignorado por Git. La auditoría verifica también el cambio manual de tema, la visibilidad del botón de retorno y el panel CSS del Punto 1.

## Auditoría específica del Punto 3

El Punto 3 mantiene exclusivamente el contador solicitado: valor inicial `0`, incremento y decremento de una unidad mediante `useState<number>`, con posibilidad de valores negativos. No incluye reinicio, límites ni persistencia del contador. La auditoría reproducible de Chromium está en `tools/punto3-contador-audit.mjs` y sus evidencias en `evidencias/contador-punto3/`: 16 capturas, 8 resoluciones, ambos temas, overflow horizontal e interno, teclado, valores grandes, persistencia del tema, controles flotantes, consola y recursos.

## Identidad visual unificada

Los cinco puntos comparten la identidad visual propia de R1: fondo arena `#F5F0E8`, verde bosque `#254D3C`, verde secundario `#A7B8A4`, acento terracota `#C17652` y fondo oscuro `#222B27`. Para botones terracota se utiliza `--r1-accent-action` (`#A95D3B` en claro y `#D48A66` con texto oscuro en oscuro) para conservar contraste WCAG AA. Cada proyecto conserva sus propios archivos CSS y define localmente las variables `--r1-*`, sin dependencias entre carpetas. La documentación detallada está en `docs/DISENO_R1.md`.
