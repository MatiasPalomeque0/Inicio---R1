# Punto 3 — Contador

El contador arranca en cero. Cada clic en «+» suma una unidad y cada clic en «−» resta una unidad. El botón Reiniciar vuelve a cero y se deshabilita cuando el valor ya es cero.

Las operaciones permanecen dentro de los enteros seguros de JavaScript (`Number.MIN_SAFE_INTEGER` a `Number.MAX_SAFE_INTEGER`). Cada botón se deshabilita si su operación quedaría fuera de ese rango. Las actualizaciones funcionales comprueban el resultado también durante secuencias rápidas de clics.

El valor es una región accesible que React actualiza al sumar, restar o reiniciar. Los valores positivos se muestran en verde, los negativos en rojo y el cero en un tono neutro. La animación se desactiva según `prefers-reduced-motion`. El selector de tema conserva el valor mientras la página está abierta. Al recargar, el contador vuelve a cero.

## Ejecutar

```powershell
npm.cmd run dev -- --host localhost --port 5203 --strictPort
```

## Verificar

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test
npm.cmd run build
npm.cmd run audit:browser
```

La auditoría abre Chromium con el servidor en `http://localhost:5203/`. Revisa el teclado, reinicio, pulsaciones rápidas, límites, contraste, movimiento reducido y diseño en ocho resoluciones y ambos temas. Las capturas y el informe de esta versión se guardan en `evidencias/contador-punto3-actual`. Las evidencias históricas siguen en `evidencias/contador-punto3`.
