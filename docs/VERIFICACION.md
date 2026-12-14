# Reporte de verificación

Fecha de ejecución: 20 de octubre de 2026.

> Este reporte conserva los resultados de la versión verificada **antes de retirar el entorno de testing** para la entrega. La versión final no contiene los runners ni las pruebas; los resultados posteriores de instalación, compilación y limpieza están en `docs/REVISION_ENTREGA_R1.md`.

## Suite funcional

| Ejercicio | Pruebas previstas | Aprobadas | Fallidas | Bloqueadas |
|---|---:|---:|---:|---:|
| Hola Mundo | 16 | 16 | 0 | 0 |
| Tarjeta de presentación | 28 (12 base + 16 gestor) | 28 | 0 | 0 |
| Contador | 18 | 18 | 0 | 0 |
| Lista de tareas | 59 (23 base + 36 gestor) | 59 | 0 | 0 |
| Formulario simple | 18 | 18 | 0 | 0 |
| **Total base + ampliación** | **139** | **139** | **0** | **0** |

Ejecución real de las regresiones: la suite anterior a la ampliación de tarjetas tuvo 101 pruebas aprobadas; la de tarjetas, 116; la del contador, 122; la del formulario, 128; y la ejecución final con el laboratorio CSS, 12 archivos y 139 pruebas aprobadas. Se conservaron las 67 pruebas originales; se agregaron 36 del gestor de listas, 16 del gestor de tarjetas, 6 del contador desplegable, 6 del formulario renovado y 8 del laboratorio CSS.

## Ejercicio 1 ampliado

| Área | Pruebas previstas | Aprobadas | Fallidas | Bloqueadas |
|---|---:|---:|---:|---:|
| Hola Mundo (Vitest/RTL) | 16 | 16 | 0 | 0 |
| Laboratorio CSS (Playwright) | 6 escenarios × 2 proyectos | 12 | 0 | 0 |

La cobertura incluye edición segura del texto, tamaño 16–64 px, cinco colores, grosor, alineación, cursiva, subrayado, tipografías, fondo de la vista previa, espaciado, transformaciones, sombras, bordes, presets, paneles ARIA, CSS válido, copia/fallback del portapapeles, reset, teclado, tema oscuro, responsive y ausencia de ejecución HTML/JavaScript.

## Ejercicio 2 ampliado

| Área | Pruebas previstas | Aprobadas | Fallidas | Bloqueadas |
|---|---:|---:|---:|---:|
| Tarjeta original | 12 | 12 | 0 | 0 |
| Gestor de tarjetas (Vitest/RTL) | 16 | 16 | 0 | 0 |
| Gestor de tarjetas (Playwright) | 13 escenarios × 2 proyectos | 26 | 0 | 0 |

La ampliación se verificó en Chromium de escritorio y perfil móvil. Incluye creación múltiple, persistencia, edición conservando ID, eliminación confirmada, búsqueda/ordenamiento, validaciones, avatar fallback, imagen PNG decodificable, rutas y seguridad frente a HTML.

## Ejercicio 5 ampliado

| Área | Pruebas previstas | Aprobadas | Fallidas | Bloqueadas |
|---|---:|---:|---:|---:|
| Formulario simple (Vitest/RTL) | 18 | 18 | 0 | 0 |
| Formulario simple (Playwright) | 4 escenarios × 2 proyectos | 8 | 0 | 0 |

La cobertura incluye vista inicial, confirmación, normalización de espacios, Unicode, acentos, guiones, apóstrofes, límites, errores accesibles, Enter, foco, limpieza, HTML/JavaScript como texto inválido, modo oscuro, responsive y consola sin errores.

## Calidad y compilación

| Verificación | Resultado |
|---|---|
| TypeScript (`npm run typecheck`) | APROBADA en la regresión final |
| ESLint (`npm run lint`) | APROBADA en la regresión final |
| Vite (`npm run build`) | APROBADA en la regresión final |
| Playwright desktop + mobile | APROBADA: 94/94 (47 escenarios × 2 proyectos) en la regresión final |
| `npm audit --audit-level=moderate` | APROBADA: 0 vulnerabilidades |
| `npm audit --omit=dev` | APROBADA: 0 vulnerabilidades de producción |
| Navegación entre secciones | APROBADA en E2E |
| Tema claro/oscuro y persistencia | APROBADA en E2E |
| Overflow horizontal en 320/375/768/1024/1920 px | APROBADA en E2E |
| Contraste visual de paneles claro/oscuro | APROBADA mediante estilos computados en `/listas` a 1024 px y persistencia del tema |
| Consola, errores de página, `alt` y etiquetas de controles en 320/375/768/1024/1920 px | APROBADA: 0 errores, 0 imágenes sin `alt`, 0 controles sin etiqueta |

No quedaron pruebas bloqueadas dentro de la matriz configurada: Playwright se ejecutó en Chromium de escritorio y Chromium móvil. Firefox/WebKit y una auditoría automática con axe no forman parte de esta ejecución. La suite actual incluye navegación a `/listas`, CRUD de lista y tarea, persistencia al recargar, duplicados normalizados con acentos, protección ante HTML, filtros, tema, responsive, el laboratorio CSS del ejercicio 1, el panel desplegable del contador con límites y validaciones, el formulario de bienvenida con reglas Unicode y foco accesible, y conflictos de borradores entre pestañas. La matriz detallada y sus limitaciones están en `docs/VALIDACIONES_TAREAS.md`.

## Auditoría de dependencias

La auditoría inicial detectó cuatro entradas vulnerables, todas transitivas de herramientas de desarrollo:

| Dependencia | Severidad inicial | Alcance | Corrección |
|---|---|---|---|
| `vitest` / `tinypool` | Crítica | Desarrollo | Vitest `4.1.12`, que actualiza `tinypool` a una versión corregida |
| `@vitest/mocker` | Moderada | Desarrollo | Resuelta al actualizar Vitest a `4.1.12` |
| `source-map-js` | Alta | Desarrollo | Override seguro a `1.2.2` |

Se eligió Vitest 4.1.12 en lugar de Vitest 5 porque conserva soporte para Node 20.19+, mientras el entorno y la documentación del proyecto mantienen esa compatibilidad. No se utilizó `npm audit fix --force`. La auditoría final completa y la auditoría omitiendo dependencias de desarrollo reportan 0 vulnerabilidades.

## Observaciones

- Los snapshots de `versiones/` no se modificaron.
- No se incorporó backend porque el ejercicio no necesita persistencia remota.
- La separación `Frontend/` y `Backend/` se conserva: el backend solo documenta la decisión de no usar API/base de datos; la ampliación usa persistencia local versionada, que es suficiente para el alcance.
- El gestor nuevo está atomizado en páginas, componentes, reglas, contexto/hook y almacenamiento; los archivos activos permanecen por debajo de 1000 líneas.
- La lista histórica de una sola colección se mantiene en `ListaTareas.tsx` para conservar compatibilidad y cobertura; la interfaz principal usa `/listas`.
- La auditoría del gestor corrigió fechas imposibles, dobles envíos, mutaciones no idempotentes, corrupción parcial de `localStorage` y conflictos detectables entre pestañas.
- El gestor de tarjetas mantiene la separación de presentación, reglas, contexto y almacenamiento; no requiere Backend porque la persistencia pedida es local.
