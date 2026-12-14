# Identidad visual unificada de R1

## Objetivo

Los cinco proyectos de R1 son aplicaciones independientes, pero comparten una misma identidad visual para presentarse como un único trabajo práctico.

## Paleta

| Rol | Tema claro | Tema oscuro |
|---|---|---|
| Fondo | `#F5F0E8` | `#222B27` |
| Superficie | `#FFFDF8` | `#2D3832` |
| Principal | `#254D3C` | `#A7B8A4` |
| Secundario | `#A7B8A4` | `#718479` |
| Acento | `#C17652` | `#D48A66` |
| Acento para texto pequeño | `#98502F` | `#E09D7D` |
| Acento para acciones con texto claro | `#A95D3B` | `#D48A66` sobre texto `#222B27` |
| Texto | `#1E2A24` | `#F5F0E8` |

Cada proyecto define sus propias variables `--r1-*` en `src/styles/global.css`; no existe una dependencia CSS entre carpetas.

R1 utiliza `Trebuchet MS` con fallback a `Segoe UI` y una familia sans-serif del sistema. Encabezados, superficies, bordes, sombras, focos y controles flotantes siguen las mismas reglas en los cinco puntos.

El modo oscuro conserva la identidad verde, arena y terracota y utiliza `prefers-color-scheme` como valor inicial cuando no existe una preferencia guardada.

## Diferencia respecto de R2

R2 está disponible en `Manejo de Rutas - R2` y utiliza una identidad azul fría basada en `#2563EB`, `#1D4ED8`, fondos azulados y tipografía Inter/system. R1 utiliza una paleta cálida y natural basada en arena, verde bosque y terracota. R2 no fue modificado.

## Verificación de contraste

La combinación terracota original `#C17652` no alcanzaba 4,5:1 cuando se utilizaba en textos pequeños. Por eso los textos de acento utilizan `--r1-accent-text`: `#98502F` en claro y `#E09D7D` en oscuro. Las mediciones reales en Chromium fueron 5,86:1 sobre `#FFFDF8`, 5,25:1 sobre `#F5F0E8` y 5,39:1 sobre `#2D3832`; todas cumplen WCAG AA para texto normal. Los botones conservan `--r1-accent-action` para no alterar la identidad visual.

La comprobación visual final de los cinco proyectos se ejecutó con Chromium en ocho resoluciones y ambos temas. El auditor del Punto 3 también contiene las ocho resoluciones y genera 16 escenarios visuales.
