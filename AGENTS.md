# Modalidad de trabajo de Matías

- Usar el estado y el renderizado reactivo de React. Aprovechar Vite HMR y React Fast Refresh durante las modificaciones autorizadas.
- Mantener el servidor existente activo si corresponde al proyecto. Evitar reinicios y recargas completas rutinarias.
- Renderizar y revisar la vista previa tras cambios de interfaz. Reutilizar la pestaña de Brave del proyecto y mantener los borradores siempre que sea técnicamente posible.
- Hacer una recarga completa solamente para comprobar persistencia, acceso directo a rutas, recuperación de datos o cambios que HMR no aplicó correctamente.
- Ejecutar las verificaciones de manera selectiva. Usar perfiles o contextos aislados para las pruebas con escritura y cerrar los procesos temporales cuando terminen.
- Conservar las dependencias y versiones instaladas salvo que un cambio necesario esté autorizado. Mantener separados los proyectos de Matías y Nehuén.

## Aclaración no intrusiva — 13 de diciembre de 2026

- Para pruebas y revisión visual, renderizar mediante Playwright/Chromium headless con perfiles aislados. La indicación anterior de reutilizar Brave se aplica únicamente cuando el usuario solicita abrir el proyecto; no autoriza usar su navegador personal para pruebas ni activar su ventana o pestaña.
- Conservar HMR/Fast Refresh y los servidores necesarios en segundo plano. No abrir terminales visibles para verificaciones; usar logs y registrar los PID con su identidad.
- No mover el mouse, enviar teclado físico, cambiar el foco ni abrir informes automáticamente. Si una apertura gráfica no permite conservar el foco, entregar la URL. Aplicar además la modalidad global de C:/Users/matia/.codex/AGENTS.md.
