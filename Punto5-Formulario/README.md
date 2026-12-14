# R1 - Formulario

Formulario controlado de React para saludar por el nombre con la hora local del dispositivo al enviar. La mañana comienza a las 06:00, la tarde a las 12:00 y la noche a las 20:00. Cambiar el tema conserva el borrador y el último saludo. Reiniciar limpia ambos y devuelve el foco al campo.

El nombre admite de 1 a 50 caracteres tras normalizar Unicode y espacios. Acepta letras, tildes y separaciones simples con espacios, guiones y apóstrofes. Rechaza números, emojis, separadores repetidos, controles y símbolos. Un pegado con controles se rechaza sin modificar el texto que ya estaba en el campo. El navegador conserva únicamente la preferencia de tema.

## Ejecutar y verificar

Desde esta carpeta, con las dependencias del proyecto disponibles:

```powershell
npm.cmd run dev -- --host localhost --port 5205 --strictPort
```

Desde otra terminal:

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test -- --maxWorkers=1
npm.cmd run build
npm.cmd run audit:browser
```

La prueba de navegador usa el Chromium de Playwright ya disponible en R1 y contextos aislados. Las horas se simulan en el navegador. Se puede fijar `R1_FORMULARIO_URL` para probar otro puerto y `R1_FORMULARIO_REPORTE` para guardar los resultados en JSON.

`node.exe scripts/regresion-r1.mjs` comprueba los cinco ejercicios, con sus servidores habituales disponibles entre 5201 y 5205. `R1_REGRESION_REPORTE` permite guardar esa salida en JSON. Las evidencias históricas del ejercicio siguen en `evidencias/formulario-punto5/`.
