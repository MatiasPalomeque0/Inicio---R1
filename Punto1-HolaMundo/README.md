# Punto 1 — Hola Mundo

Presenta el saludo «¡Hola, mundo!» en una tarjeta centrada. El botón **Cambiar estilo** recorre Clásico, Moderno, Minimalista, Retro y Creativo. Después del quinto vuelve a Clásico. Junto a la tarjeta se muestra el estilo actual y su posición. La paleta usa salvia, esmeralda, verde grisáceo, oliva y lima, con una variante de cada estilo para los temas claro y oscuro.

Los cinco estilos se definen en un array de `HolaMundo.tsx`. Un estado de React guarda el índice y la clase de la tarjeta cambia con él. Los estilos CSS se mantienen en `HolaMundo.css`. El control de tema conserva su preferencia en `localStorage`.

## Ejecutar

```bash
npm ci
npm run dev
```

## Verificar

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```
