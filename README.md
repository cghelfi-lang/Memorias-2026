# Memorias 2026 · Departamento de Matemática

Sitio estático (HTML + CSS + JS, sin dependencias ni build).

## Archivos
- `index.html` — estructura de las secciones (diapositivas).
- `styles.css` — diseño.
- `data.js` — **cifras y textos editables** (aquí se cambian los números).
- `centros-data.js` — límites reales de los departamentos (repositorio alotropico/uruguay.geo, datos GADM, simplificados) y un punto aproximado por centro (generado desde el KML).
- `logo-matematica.svg` — logo en blanco.
- `app.js` — navegación, animaciones y mapa.

## Publicar en Vercel
**Opción A (web):** subir esta carpeta a un repositorio de GitHub → vercel.com → Add New → Project → importar → Deploy. Framework: "Other". Sin build command.

**Opción B (CLI):** dentro de esta carpeta ejecutar `npx vercel` y luego `npx vercel --prod`.

## Editar datos
Abrir `data.js`. Los colores están en las variables al inicio de `styles.css`.
