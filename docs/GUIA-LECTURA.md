# Guía de lectura del código

## Punto de entrada

1. `Frontend/index.html` contiene `<div id="root">` y carga `src/main.tsx`.
2. `main.tsx` crea la raíz de React y monta `App`.
3. `main.tsx` agrega `BrowserRouter`; `App.tsx` compone la portada y deriva `/listas/*` y `/tarjetas/*` a sus gestores.
4. Cada ejercicio mantiene su interfaz, lógica y estilos cerca de su carpeta.

## Separación de responsabilidades

- `App.tsx`: composición general y datos iniciales.
- `Navbar`, `ThemeToggle` y `ScrollTop`: comportamiento transversal de layout.
- `HolaMundo`, `TarjetaPresentacion`, `Contador` y `FormularioSimple`: estado local y presentación de cada ejercicio. `HolaMundo` separa tipos/presets, reglas/generador CSS, vista previa y paneles; `Contador` separa además sus reglas numéricas y el borrador de configuración en `contadorRules.ts`; `FormularioSimple` separa la validación y normalización de nombres en `formularioRules.ts`.
- `ListaTareas/manager`: separa páginas, componentes presentacionales, reglas puras, contexto/hook y persistencia versionada.
- `TarjetaPresentacion/manager`: separa listado, formulario, detalle, adaptador de Props, reglas de validación, contexto/hook y almacenamiento versionado.
- `types.ts`: contratos compartidos de perfil, tarea, tema y filtros.

## Flujo de compatibilidad histórica

El componente original `ListaTareas.tsx` y sus 23 pruebas se mantienen para no romper el ejercicio histórico. El acceso visible de la aplicación usa el gestor modular en `/listas`; al iniciar, `storage.ts` lee `tp-react-gestor-listas` y, si todavía no existe, migra la clave antigua `tp-react-tareas`.

`TaskManagerContext.tsx` concentra las mutaciones inmutables y las delega en `rules.ts` para normalización, validación, estadísticas, orden y vencimientos. Las páginas reciben IDs desde React Router y los componentes `ListCard` y `TaskCard` solo presentan datos y emiten eventos por Props.

## Flujo de accesibilidad

Los controles usan `label`/`htmlFor`, nombres accesibles, `aria-live`, `role="alert"`, `aria-invalid`, `aria-pressed` y foco visible. El menú responsive puede abrirse con teclado y se cierra con `Escape`.

## Verificación

La suite Vitest conservó HM-01 a HM-16, TP-01 a TP-12, C-01 a C-18, LT-01 a LT-23 y FS-01 a FS-18, y agregó cobertura de reglas, persistencia, recuperación, idempotencia, estadísticas generales, rutas de ambos gestores y conflictos de edición entre pestañas hasta completar 139 pruebas antes de la limpieza. Playwright comprobó navegación, CRUD de listas/tareas y tarjetas, duplicados, persistencia, imágenes, seguridad de texto, tema, formulario, recuperación, overflow en cinco resoluciones, el laboratorio CSS, el contador desplegable y la portada del gestor de listas, con proyectos desktop y mobile (94 ejecuciones). La evidencia de esa ejecución se conserva en `docs/REVISION_ENTREGA_R1.md`.
