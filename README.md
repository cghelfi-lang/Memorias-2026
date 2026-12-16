# Memorias 2026 · Equipo de Matemática

Sitio estático (HTML + CSS + JS, sin dependencias ni build).

## Archivos
- `index.html` — estructura de las secciones (diapositivas).
- `styles.css` — diseño.
- `data.js` — **cifras y textos editables** (aquí se cambian los números).
- `centros-data.js` — centros por departamento y categoría (generado desde el KML).
- `app.js` — navegación, animaciones y mapa.

## Publicar en Vercel
**Opción A (web):** subir esta carpeta a un repositorio de GitHub → vercel.com → Add New → Project → importar → Deploy. Framework: "Other". Sin build command.

**Opción B (CLI):** dentro de esta carpeta ejecutar `npx vercel` y luego `npx vercel --prod`.

## Editar datos
Abrir `data.js`. Los campos marcados `PENDIENTE` esperan confirmación.
