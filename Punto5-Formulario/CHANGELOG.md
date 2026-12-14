# Changelog — Punto 5

## 2026-11-03

### Validaciones y auditoría integral

- Se separó el estado del input (`nombre`) del último nombre enviado (`nombreEnviado`).
- Se agregó normalización de espacios consecutivos y extremos.
- Se agregó límite máximo de 80 caracteres sin truncamiento silencioso.
- Se preserva la última bienvenida válida ante errores de validación.
- Se agregaron `aria-invalid`, `aria-describedby` y `aria-live="polite"`.
- Se ampliaron los tests unitarios a 8 casos.
- Se creó una auditoría Playwright con 36 verificaciones individuales y 11 pruebas de robustez.
- Se corrigió la superposición del botón volver arriba con el botón Enviar en pantallas de 320 px.
- Resultado: 36/36 funcionales, 11/11 robustez y 16/16 visuales aprobados.
