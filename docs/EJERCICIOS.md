# Documentación de los cinco ejercicios

## 1. Hola Mundo

`HolaMundo.tsx` inicia con `Hola, mundo!` y conserva el ejercicio original como un laboratorio CSS. La configuración tipada vive en `holaMundoTypes.ts`, las reglas, presets y el generador en `holaMundoRules.ts`, y la vista previa, el panel avanzado y el panel CSS están atomizados en componentes separados.

El usuario puede editar texto libre sin recortes silenciosos, elegir cinco colores, tamaño entre 16 y 64 px, grosor, alineación, cursiva y subrayado. La personalización avanzada permite elegir tipografía, color de fondo de la vista previa, `letter-spacing`, `line-height`, transformación, sombra, bordes, radio y padding. Los estilos rápidos Clásico, Moderno, Elegante, Neón y Minimalista actualizan la misma configuración que se aplica visualmente.

`Código CSS generado` permanece cerrado por defecto, diferencia las reglas del texto y del contenedor, se actualiza desde la configuración única y ofrece copia con mensaje de éxito o fallback si el portapapeles falla. Los valores numéricos, colores y opciones se validan antes de aplicarse; el contenido se renderiza como texto de React, por lo que HTML y JavaScript no se ejecutan. El diseño conserva la tarjeta redondeada, modo claro/oscuro, foco visible, animaciones reducidas y adaptación a 320, 375, 768, 1024 y 1920 px.

## 2. Tarjeta de presentación

`TarjetaPresentacion.tsx` recibe un `ProfileData` por Props y conserva la tarjeta editable original. Su variante visual se reutiliza en el gestor múltiple `/tarjetas`, que incorpora `/tarjetas/crear`, `/tarjetas/:id`, `/tarjetas/:id/editar`, búsqueda, ordenamiento, detalle, CRUD y persistencia versionada. Los datos obligatorios y opcionales se validan, los posibles duplicados solo generan advertencia, y cada tarjeta mantiene un ID y fecha de creación propios.

Las imágenes locales JPG/JPEG, PNG y WebP se limitan a 2 MB y se decodifican antes de mostrarse; sin imagen se usa un avatar SVG. La descripción admite hasta 500 caracteres, el correo y el teléfono se validan de manera flexible y los sitios externos requieren HTTPS. La recuperación del almacenamiento conserva tarjetas válidas frente a registros corruptos. El detalle completo de reglas y pruebas está en [TARJETAS_PRESENTACION.md](TARJETAS_PRESENTACION.md).

## 3. Contador

`Contador.tsx` acepta valor inicial, paso entero y límites opcionales. El panel de configuración permanece cerrado hasta que se solicita, usa `aria-expanded`/`aria-controls`, descarta cambios pendientes al cerrarse y valida todos los campos antes de aplicarlos. Incrementar y decrementar usan callbacks funcionales, nunca generan `NaN`/`Infinity` y, si el paso supera la distancia hasta un límite, ajustan el resultado al límite sin sobrepasarlo.

## 4. Gestor de listas y tareas

El ejercicio activo está disponible en `/listas` y se divide en páginas de listas, formularios, detalle de lista y detalle de tarea. Cada `TaskList` contiene tareas con `id`, título, descripción, prioridad (`low`, `medium`, `high`), fecha límite opcional, estado, `createdAt`, `updatedAt` y `completedAt`.

El gestor permite crear, editar y eliminar listas; buscar y ordenar listas; consultar estadísticas por lista y un resumen general de totales, pendientes, completadas y porcentaje de progreso; crear, editar, completar, reabrir y eliminar tareas; filtrar por estado, vencimiento y texto; y ordenar por fecha, título, prioridad o vencimiento. Las eliminaciones se confirman y la limpieza masiva solo afecta tareas completadas.

La regla de duplicados normaliza espacios, mayúsculas y acentos: no puede haber dos tareas pendientes equivalentes dentro de la misma lista. Una tarea completada puede compartir título, pero al reabrirla se vuelve a comprobar el conflicto. Los nombres y títulos con saltos de línea o controles se rechazan, y las fechas calendario imposibles no se aceptan. Las fechas pasadas requieren confirmación explícita.

`storage.ts` guarda un documento versionado en `tp-react-gestor-listas`, migra registros válidos de `tp-react-tareas` cuando no existe el documento nuevo, y recupera parcialmente JSON corrupto: conserva registros válidos, repara valores recuperables y mantiene una copia de respaldo del original. También escucha cambios de otras pestañas. No se incorporó Backend porque el requisito es persistencia local y no existe una necesidad real de red o base de datos.

## 5. Formulario simple

`FormularioSimple.tsx` separa la entrada editada del nombre validado y presenta dos estados: formulario inicial con `¡Bienvenido!` y confirmación personalizada con `¡Hola, ...!`. `formularioRules.ts` centraliza la normalización NFC, la compactación de espacios y la validación Unicode: exige entre 2 y 60 caracteres, permite letras, tildes, ñ, guiones, apóstrofes y dígitos dentro de nombres con letras, y rechaza controles, saltos de línea, HTML/JavaScript y entradas solo numéricas o simbólicas.

El envío no recarga la página, acepta Enter, informa errores junto al campo mediante `role="alert"`, `aria-invalid` y `aria-describedby`, conserva la entrada para corregirla, enfoca el campo al volver y permite limpiar el estado. La interfaz incluye vista de confirmación, modo claro/oscuro, animación respetuosa de `prefers-reduced-motion` y adaptación responsive.
