# Punto 2 — Tarjeta de presentación

El proyecto permite crear, editar y eliminar tarjetas de presentación. Al eliminar una tarjeta, se pide confirmación.

La tarjeta individual recibe sus datos mediante Props tipadas. El gestor mantiene el array en estado React y lo persiste en `localStorage`.

## Validaciones y seguridad

- El nombre, el apellido y la profesión son obligatorios. La imagen es opcional.
- Al crear una tarjeta o cambiar esos tres datos, se rechaza la coincidencia con otra tarjeta aunque varíen las mayúsculas, las tildes o los espacios.
- El nombre y el apellido admiten de 1 a 50 caracteres, letras Unicode y separadores de nombres compuestos. La profesión admite de 2 a 80 caracteres, con números y signos usados en casos como «Diseñador 3D» o «Desarrollador C++».
- Las nuevas URLs de imagen usan HTTPS y admiten hasta 2048 caracteres. Los archivos PNG, JPG, JPEG, WEBP y GIF tienen un límite de 1,5 MB. Se comprueban su extensión, tipo, firma y decodificación.
- Las imágenes guardadas de origen incompatible conservan su valor original. Se muestra un avatar con un aviso hasta que se reemplace o se quite la imagen.
- No se renderiza HTML ingresado por el usuario.
- Los datos recuperados desde `localStorage` se validan antes de mostrarse.
- Un cambio se aplica recién cuando se guarda correctamente en el navegador. Si los datos no se pueden leer completos, se dejan intactos y se suspenden los cambios. Si otra pestaña actualizó las tarjetas, se pide recargar antes de guardar.
- La eliminación requiere confirmación. El cuadro devuelve el foco al botón de origen o al encabezado de tarjetas si la tarjeta se eliminó.
- Si la tarjeta no tiene imagen o esta no se puede cargar, se muestra un avatar SVG local adaptado al tema.
- El listado usa columnas fluidas en escritorio y una tarjeta por fila en resoluciones pequeñas; las imágenes conservan proporción con `object-fit: contain`.

## Organización principal

```text
src/
├── components/
│   ├── FormularioTarjeta/     # creación y edición
│   ├── GestorTarjetas/        # coordinación del ABML
│   ├── TarjetaPresentacion/   # tarjeta reutilizable con Props
│   ├── TarjetasListado/       # listado y estado vacío
│   ├── ScrollToTop/
│   └── ThemeToggle/
├── hooks/useTarjetas.ts       # estado y mutaciones inmutables
├── types/tarjetas.ts          # interfaces y tipos
└── utils/                     # validaciones y persistencia
```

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

`src/components/TarjetaPresentacion/TarjetaPresentacion.tsx` recibe `id`, `nombre`, `apellido`, `profesion` e `imagen`, además de callbacks tipados para editar y eliminar. La imagen tiene `alt`, es responsive y utiliza `object-fit: contain`.

El tema se alterna desde el encabezado de R1. El botón para volver arriba aparece al desplazarse.

## Auditoría histórica previa al cambio de imagen opcional

La auditoría integral del ABML se ejecuta desde la raíz de R1 con el servidor del Punto 2 activo:

```bash
node tools/punto2-abml-audit.mjs
```

La ejecución utiliza un contexto aislado de Playwright y genera evidencias en `evidencias/abml-punto2/`. La última ejecución aprobó las 34 verificaciones solicitadas, 4 casos de robustez y las 16 combinaciones visuales de las ocho resoluciones en ambos temas.
