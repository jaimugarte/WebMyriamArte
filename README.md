# Myriam Arte — web

Web de la pintora Myriam ([@myriam_arte_](https://www.instagram.com/myriam_arte_/)): portfolio, ficha de cada obra con compra online, encargos, galerías y contacto.

Es una web estática (HTML + CSS + JS, sin compilación) pensada primero para móvil. Myriam la gestiona con tres herramientas gratuitas:

| Qué | Herramienta | Dónde |
|---|---|---|
| Añadir, editar, ocultar y ordenar cuadros, y cambiar los textos | **Pages CMS** | https://app.pagescms.org |
| Cobrar y ver pedidos | **Stripe Payment Links** | https://dashboard.stripe.com (y app de Stripe) |
| Ver visitas y qué cuadros interesan | **GoatCounter** | https://TU-CODIGO.goatcounter.com |

## Estructura

```
index.html                 Página completa
css/styles.css             Estilos y paleta
js/main.js                 Carga los contenidos y pinta galería, ficha, filtros, formulario…
content/obras.json         ← Cuadros (se edita desde Pages CMS)
content/ajustes.json       ← Textos, contacto, código de estadísticas (Pages CMS)
img/obras/                 Fotos de los cuadros (se suben desde Pages CMS)
.pages.yml                 Qué campos ve Myriam en el panel
.github/workflows/         Reduce automáticamente las fotos grandes que se suben
```

---

## Puesta en marcha (una sola vez, la hace Jaime)

### 1. Publicar la web (Cloudflare Pages, gratis)
Se usa Cloudflare Pages y no GitHub Pages porque las condiciones de GitHub Pages no permiten webs cuyo fin principal sea vender.

1. Cloudflare → **Workers & Pages** → **Create application** → abajo, **Continue to Pages / Get started** → **Import an existing Git repository**.
2. **GitHub** → autorizar (basta con dar acceso solo a `WebMyriamArte`) → elegir el repo → **Begin setup**.
3. **Project name**: `myriam-abris` (será `https://myriam-abris.pages.dev`). **Production branch**: `main`.
4. **Framework preset**: *None*. **Build command**: vacío. **Build output directory**: vacío (o `/`).
5. **Save and Deploy**. En 1 minuto la web está publicada.

Cada cambio en `main` (incluidos los que se guardan desde Pages CMS) se publica solo en 1–2 minutos.
Dominio propio: proyecto → **Custom domains** → *Set up a custom domain*.

### 2. Panel de edición (Pages CMS)
1. Entra en https://app.pagescms.org con tu cuenta de GitHub e instala la app de Pages CMS **solo** en el repo `WebMyriamArte`.
2. Abre el proyecto: verás **Cuadros** y **Textos y contacto**.
3. En **Collaborators**, invita el email de Myriam. Ella entra con un enlace a su correo, sin cuenta de GitHub.
4. Recomendado: invítate antes con otro email tuyo para ver lo que verá ella.

Cada vez que se guarda, el cambio se sube al repo y la web se actualiza en 1–2 minutos.

### 3. Pagos (Stripe)
1. Crea la cuenta en https://dashboard.stripe.com/register con los datos de Myriam (autónoma o particular) y su IBAN.
2. En **Configuración → Branding** sube el nombre "Myriam Arte" y los colores (#2b2620 / #a8844a) para que la página de pago se vea igual que la web.
3. Activa en **Configuración → Emails** los *recibos de pago exitoso* (al cliente) y las notificaciones de pagos (a Myriam).
4. Instala la app **Stripe Dashboard** en el móvil de Myriam para recibir avisos de cada venta.

**Crear el enlace de un cuadro** (≈ 2 min, lo puede hacer Myriam):
1. Stripe → **Enlaces de pago → + Nuevo** → *Productos o suscripciones* → producto nuevo con título, foto y precio (pago único, EUR).
2. Opciones:
   - ✅ **Recopilar direcciones** → *Direcciones de facturación y envío* → países: España (y los que se quieran).
   - ✅ **Requerir número de teléfono** (útil para el transportista).
   - ✅ **Limitar el número de pagos → 1** (es una obra única: el enlace se desactiva tras la venta).
3. Pestaña **Después del pago** → *No mostrar página de confirmación, redirigir a tu web* →
   `https://myriam-abris.pages.dev/?compra=ok (o el dominio propio + `/?compra=ok`)`
4. Crear enlace → copiarlo → en Pages CMS pegarlo en el campo **Enlace de pago de Stripe** del cuadro y poner el **Precio**.

Si un cuadro no tiene enlace, la ficha muestra solo «Me interesa» / WhatsApp (venta por consulta, transferencia o Bizum).

**Cuando se vende un cuadro:** llega el aviso de Stripe con la dirección de envío → se envía → en Pages CMS se cambia su estado a **Vendido**.

### 4. Estadísticas (GoatCounter)
1. Crea una cuenta en https://www.goatcounter.com/signup eligiendo un código (p. ej. `myriamarte`).
2. En Pages CMS → **Textos y contacto** → campo *Código de estadísticas* → escribe ese código.
3. Ya está. En el panel de GoatCounter se ve: visitas por día, desde dónde llegan (Instagram, Google…), móvil u ordenador, y eventos de interés:
   - `obra/<cuadro>` → alguien abrió la ficha de ese cuadro
   - `comprar/<cuadro>` → pulsó «Comprar»
   - `interes/<cuadro>`, `whatsapp/<cuadro>` → preguntó por él
   - `compra/completada` → volvió de Stripe tras pagar
   - `contacto/enviado` → usó el formulario

   GoatCounter no usa cookies, así que no hace falta banner de cookies. Puedes darle a Myriam su propio usuario desde *Settings → Users*.

---

## Desarrollo local

Los contenidos se cargan con `fetch`, así que hay que servir la carpeta (abrir `index.html` con doble clic no funciona):

```bash
python3 -m http.server 8000   # → http://localhost:8000
```

## Pendiente de contenido
- [x] Catálogo real importado de su web de Framer (21 obras, precios y vendidas) — confirmar con Myriam que sigue al día
- [x] WhatsApp real (+34 610 873 515). Sin email: el formulario envía por WhatsApp
- [ ] Email de contacto (opcional)
- [ ] Año y una breve descripción de cada obra (opcional)
- [ ] Más obras, con fotos de frente y buena luz
- [ ] Dominio propio (p. ej. myriamarte.com) → si se añade, cambiar también la URL de redirección en los enlaces de Stripe

## Ideas para más adelante
- Marcar el cuadro como vendido automáticamente al recibir el pago (webhook de Stripe + GitHub Action)
- Formulario con envío directo (sin abrir el correo del visitante)
- Versión en inglés para galerías y compradores internacionales
