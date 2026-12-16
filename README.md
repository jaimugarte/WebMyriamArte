# Myriam Arte — web

Web de la pintora Myriam ([@myriam_arte_](https://www.instagram.com/myriam_arte_/)): portfolio, ficha de cada obra, encargos, galerías, compra y contacto.

Es una web estática (HTML + CSS + JavaScript, sin dependencias ni compilación), pensada primero para móvil y adaptada a tablet y ordenador.

## Estructura

```
index.html        Página completa (todas las secciones)
css/styles.css    Estilos y paleta
js/obras.js       ← DATOS: contacto y lista de cuadros (lo que más se edita)
js/main.js        Galería, filtros, ficha de obra, menú y formulario
img/obras/        Fotos de los cuadros
img/              Fotos de ambiente
```

## Cómo añadir o cambiar un cuadro

1. Sube la foto a `img/obras/` (JPG, ~1200 px de lado largo, recortada al lienzo).
2. En `js/obras.js`, copia un bloque `{ ... }` de la lista `OBRAS` y cambia los datos.
3. `estado` puede ser `"disponible"`, `"reservado"` o `"vendido"`. `precio` en euros o `null` para "Precio a consultar".

Cada obra tiene un enlace directo para compartir: `…/#obra-<id>` (p. ej. `#obra-dos-barcas`).

## Pendiente (contenido provisional)

- [ ] Email y WhatsApp reales en `js/obras.js` (`CONTACTO`)
- [ ] Títulos, técnica, medidas, año y precio reales de cada obra
- [ ] Biografía real en la sección "La artista" (`index.html`)
- [ ] Más obras, con fotos de frente y buena luz
- [ ] Dominio propio

## Ver en local

Abre `index.html` en el navegador, o sirve la carpeta:

```bash
python3 -m http.server 8000
```

## Publicar (GitHub Pages)

Settings → Pages → *Deploy from a branch* → `main` / `(root)`. La web quedará en
`https://jaimugarte.github.io/WebMyriamArte/`.

## Próximos pasos posibles

- Formulario con envío directo (Formspree o similar) en lugar de abrir el correo
- Pago online de obras (Stripe Payment Links: un enlace por cuadro, sin servidor)
- Versión en inglés para galerías y compradores internacionales
