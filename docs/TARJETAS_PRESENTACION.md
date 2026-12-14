# Ejercicio 2 — Gestor de tarjetas de presentación

La ampliación del ejercicio 2 está disponible en `/tarjetas`, con rutas para crear, consultar y editar:

- `/tarjetas`
- `/tarjetas/crear`
- `/tarjetas/:id`
- `/tarjetas/:id/editar`

## Arquitectura

`TarjetaPresentacion.tsx` conserva el ejercicio original y ahora expone una variante visual reutilizable. El gestor la usa para todas las tarjetas mediante Props tipadas; no existen componentes específicos por persona.

La lógica está separada en:

- `manager/types.ts`: modelos persistidos e inputs.
- `manager/rules.ts`: normalización, validaciones, advertencias de posibles duplicados e imágenes.
- `manager/storage.ts`: esquema versionado, recuperación parcial y respaldo de JSON corrupto.
- `manager/CardManagerContext.tsx` y `useCardManager.ts`: estado, CRUD, sincronización detectable entre pestañas y persistencia.
- `manager/pages/`: listado, formulario, detalle y ruta no encontrada.
- `manager/components/`: formulario y adaptador de presentación reutilizable.
- `manager/CardManager.css`: layout responsive, foco visible y tema claro/oscuro.

## Reglas verificadas

- Nombre y apellido: obligatorios, máximo 60 caracteres, sin saltos de línea ni controles.
- Profesión: obligatoria, máximo 100 caracteres.
- Descripción: opcional, máximo 500 caracteres y con saltos de línea permitidos.
- Correo, teléfono y sitio web HTTPS: opcionales y validados si se completan.
- Las tarjetas pueden compartir nombre y apellido. Un posible duplicado solo genera una advertencia.
- Cada tarjeta conserva un ID inmutable, `createdAt` y `updatedAt` solo cuando hay cambios reales.
- Las imágenes aceptadas son JPG/JPEG, PNG y WebP, con límite de 2 MB y decodificación previa. Se almacenan como Data URL local; si no hay imagen se usa un avatar SVG de fallback.
- Los textos se renderizan como texto de React; no se utiliza `dangerouslySetInnerHTML`.
- La persistencia usa `localStorage` versionado con la clave `tp-react-tarjetas-presentacion`. Los registros válidos no se pierden por la presencia de registros corruptos.

## Verificación ejecutada

| Verificación | Resultado |
|---|---|
| TypeScript | Aprobada |
| ESLint | Aprobada |
| Vitest + React Testing Library antes de la limpieza | 27 pruebas del módulo aprobadas |
| Suite Vitest completa antes de la limpieza | 139/139 aprobadas |
| Playwright desktop + mobile antes de la limpieza | 94/94 aprobadas, incluyendo 26 ejecuciones del gestor de tarjetas |
| Build de producción | Aprobado |
| Responsive 320, 375, 768, 1024 y 1920 px | Aprobado sin overflow horizontal |
| Persistencia y recuperación | Aprobadas mediante pruebas unitarias y E2E |

La prueba E2E de imagen genera un PNG válido en el navegador para comprobar decodificación, vista previa y recuperación después de recargar. Los formatos JPG y WebP comparten la validación MIME y el mismo flujo de decodificación; no se duplicaron escenarios idénticos innecesariamente.

## Limitaciones conocidas

La persistencia es local al navegador y no sincroniza dispositivos. El límite de 2 MB evita los archivos más problemáticos, pero `localStorage` sigue teniendo una cuota finita; si el navegador rechaza la escritura se muestra un error y no se afirma que el cambio quedó guardado. Para una colección grande o imágenes pesadas, la evolución recomendada es IndexedDB sin cambiar la capa de presentación.
