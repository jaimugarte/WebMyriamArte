(() => {
  "use strict";

  /* Los contenidos se editan desde el panel (Pages CMS) y viven en:
       content/obras.json   → lista de cuadros
       content/ajustes.json → textos, contacto y estadísticas            */

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = (t) => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ESTADOS = { disponible: "Disponible", reservado: "Reservado", vendido: "Vendido" };
  const CATEGORIAS = { paisaje: "Paisaje", textura: "Textura y relieve", abstracto: "Abstracto", otros: "Otros" };

  let AJ = {};      // ajustes
  let OBRAS = [];   // obras visibles

  const cargar = (url) => fetch(`${url}?v=${Date.now()}`).then((r) => { if (!r.ok) throw new Error(url); return r.json(); });

  /* ---------- Estadísticas (GoatCounter) ---------- */
  const contar = (path, title) => {
    if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path, title: title || path, event: true });
  };
  const activarEstadisticas = (codigo) => {
    if (!codigo || location.protocol === "file:") return;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://gc.zgo.at/count.js";
    s.dataset.goatcounter = `https://${codigo}.goatcounter.com/count`;
    document.head.appendChild(s);
  };

  /* ---------- Enlaces de contacto ---------- */
  const telefono = (n) => String(n).replace(/^34(\d{3})(\d{3})(\d{3})$/, "+34 $1 $2 $3");
  const waLink = (texto) => `https://wa.me/${AJ.whatsapp}?text=${encodeURIComponent(texto)}`;

  const aplicarAjustes = () => {
    const set = (sel, val) => { const el = $(sel); if (el && val) el.textContent = val; };
    set("#hero-t1", AJ.portada_titulo);
    set("#hero-t2", AJ.portada_titulo_destacado);
    set("#hero-text", AJ.portada_texto);
    set("#envios", AJ.envios_texto);

    if (AJ.portada_imagen) {
      $("#hero-img").src = AJ.portada_imagen;
      const o = OBRAS.find((x) => x.imagen === AJ.portada_imagen);
      $("#hero-img").alt = o ? `Cuadro de Myriam: ${o.titulo}` : "Cuadro de Myriam";
      $("#hero-cap").textContent = o ? o.titulo : "";
    }
    if (AJ.biografia) {
      $("#bio").innerHTML = AJ.biografia.split(/\n\s*\n/).map((p) => `<p>${esc(p.trim())}</p>`).join("");
    }
    if (AJ.email) $$(".js-email").forEach((a) => { a.href = `mailto:${AJ.email}`; a.textContent = AJ.email; });
    else $$(".js-email").forEach((a) => { a.closest("li").hidden = true; });
    if (AJ.whatsapp) $$(".js-whatsapp-label").forEach((a) => { a.textContent = `WhatsApp · ${telefono(AJ.whatsapp)}`; });
    if (!AJ.email && AJ.whatsapp) $("#form-hint").textContent = "Se abrirá WhatsApp con tu mensaje preparado.";
    if (AJ.nombre) $$(".js-nombre").forEach((el) => { el.textContent = AJ.nombre; });
    const waLi = $(".js-whatsapp")?.closest("li");
    if (AJ.whatsapp) {
      $$(".js-whatsapp").forEach((a) => { a.href = waLink("Hola Myriam, he visto tu web y me gustaría hablar contigo."); });
    } else if (waLi) waLi.hidden = true;
    if (AJ.instagram) {
      $$(".js-instagram").forEach((a) => { a.href = `https://www.instagram.com/${AJ.instagram}/`; });
      $$(".js-instagram-label").forEach((a) => { a.textContent = `Instagram · @${AJ.instagram}`; });
    }
  };

  /* ---------- Cabecera y menú móvil ---------- */
  const header = $(".header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const btn = $(".menu-btn");
  const nav = $("#nav");
  const setMenu = (open) => {
    btn.setAttribute("aria-expanded", open);
    btn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  };
  btn.addEventListener("click", () => setMenu(btn.getAttribute("aria-expanded") !== "true"));
  $$("a", nav).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Galería ---------- */
  const gallery = $("#gallery");
  const precioTexto = (o) =>
    o.estado === "vendido" ? "Obra vendida" :
    o.precio ? euros(o.precio) : "Precio a consultar";
  const euros = (n) => Math.round(Number(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €";
  const puedeComprar = (o) => o.estado === "disponible" && /^https:\/\//.test(o.enlace_compra || "");

  const pintarGaleria = () => {
    gallery.innerHTML = OBRAS.map((o) => `
      <button class="obra reveal" data-id="${esc(o.id)}" data-cat="${esc(o.categoria)}" data-estado="${esc(o.estado)}"
              aria-label="Ver ${esc(o.titulo)}">
        <div class="obra__frame">
          <img src="${esc(o.imagen)}" alt="${esc(o.titulo)}${o.tecnica ? ", " + esc(o.tecnica.toLowerCase()) : ""}" loading="lazy">
        </div>
        <div class="obra__info">
          <div>
            <div class="obra__title">${esc(o.titulo)}</div>
            <div class="obra__meta">${[o.tecnica, o.medidas].filter(Boolean).map(esc).join(" · ")}</div>
            ${o.precio && o.estado !== "vendido" ? `<div class="obra__price">${esc(precioTexto(o))}</div>` : ""}
          </div>
          <span class="badge badge--${esc(o.estado)}">${ESTADOS[o.estado] || ""}</span>
        </div>
      </button>`).join("") || '<p class="gallery__empty">Pronto habrá obra nueva aquí.</p>';
  };

  /* ---------- Filtros (solo las categorías que existen) ---------- */
  const pintarFiltros = () => {
    const cats = [...new Set(OBRAS.map((o) => o.categoria).filter((c) => CATEGORIAS[c]))];
    const hayDisponibles = OBRAS.some((o) => o.estado === "disponible") && OBRAS.some((o) => o.estado !== "disponible");
    const chips = [["todas", "Todas"], ...(cats.length > 1 ? cats.map((c) => [c, CATEGORIAS[c]]) : []), ...(hayDisponibles ? [["disponible", "Disponibles"]] : [])];
    const cont = $("#filters");
    if (chips.length < 2) { cont.hidden = true; return; }
    cont.innerHTML = chips.map(([v, l], i) => `<button class="chip${i ? "" : " is-active"}" data-filter="${v}">${l}</button>`).join("");
    $$(".chip", cont).forEach((chip) => chip.addEventListener("click", () => {
      $$(".chip", cont).forEach((c) => c.classList.toggle("is-active", c === chip));
      const f = chip.dataset.filter;
      let visibles = 0;
      $$(".obra", gallery).forEach((el) => {
        const show = f === "todas" || el.dataset.cat === f || (f === "disponible" && el.dataset.estado === "disponible");
        el.classList.toggle("is-hidden", !show);
        if (show) { visibles++; el.classList.add("is-visible"); }
      });
      $(".gallery__empty")?.remove();
      if (!visibles) gallery.insertAdjacentHTML("beforeend", '<p class="gallery__empty">No hay obras en esta categoría por ahora.</p>');
    }));
  };

  /* ---------- Ficha de obra (modal) ---------- */
  const modal = $("#modal");
  let actual = null;

  const abrirDialogo = (d) => (typeof d.showModal === "function" ? d.showModal() : d.setAttribute("open", ""));
  const cerrarDialogo = (d) => (d.close ? d.close() : d.removeAttribute("open"));

  const abrir = (id) => {
    const o = OBRAS.find((x) => x.id === id);
    if (!o) return;
    actual = o;
    $("#modal-img").src = o.imagen;
    $("#modal-img").alt = o.titulo;
    $("#modal-badge").textContent = ESTADOS[o.estado] || "";
    $("#modal-badge").className = `badge badge--${o.estado}`;
    $("#modal-title").textContent = o.titulo;
    $("#modal-meta").textContent = [o.tecnica, o.medidas, o.anio].filter(Boolean).join(" · ");
    $("#modal-desc").textContent = o.descripcion || "";
    $("#modal-price").textContent = precioTexto(o);

    const comprar = puedeComprar(o);
    $("#modal-comprar").hidden = !comprar;
    $("#modal-secure").hidden = !comprar;
    if (comprar) {
      $("#modal-comprar").href = o.enlace_compra;
      $("#modal-comprar").textContent = o.precio ? `Comprar · ${precioTexto(o)}` : "Comprar";
    }
    $("#modal-interes").textContent =
      o.estado === "vendido" ? "Quiero una obra similar" : comprar ? "Tengo una pregunta" : "Me interesa esta obra";
    $("#modal-wa").hidden = !AJ.whatsapp;
    $("#modal-wa").href = waLink(`Hola Myriam, me interesa tu obra "${o.titulo}". ¿Podrías darme más información?`);

    abrirDialogo(modal);
    history.replaceState(null, "", `#obra-${o.id}`);
    contar(`obra/${o.id}`, `Ficha: ${o.titulo}`);
  };

  modal.addEventListener("close", () => history.replaceState(null, "", location.pathname + location.search));
  gallery.addEventListener("click", (e) => { const card = e.target.closest(".obra"); if (card) abrir(card.dataset.id); });
  $(".modal__close").addEventListener("click", () => cerrarDialogo(modal));
  modal.addEventListener("click", (e) => { if (e.target === modal) cerrarDialogo(modal); });

  $("#modal-comprar").addEventListener("click", () => contar(`comprar/${actual.id}`, `Clic en Comprar: ${actual.titulo}`));
  $("#modal-wa").addEventListener("click", () => contar(`whatsapp/${actual.id}`, `WhatsApp: ${actual.titulo}`));
  $("#modal-interes").addEventListener("click", (e) => {
    e.preventDefault();
    cerrarDialogo(modal);
    contar(`interes/${actual.id}`, `Me interesa: ${actual.titulo}`);
    prepararMensaje("Interés en una obra",
      actual.estado === "vendido"
        ? `Hola Myriam, he visto "${actual.titulo}" y me gustaría una obra similar.`
        : `Hola Myriam, me interesa tu obra "${actual.titulo}"${actual.medidas ? ` (${actual.medidas})` : ""}. ¿Podrías darme más información?`);
  });

  /* ---------- Formulario de contacto ---------- */
  const form = $("#form");
  function prepararMensaje(asunto, texto) {
    $("#asunto").value = asunto;
    if (texto) $("#mensaje").value = texto;
    $("#contacto").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    setTimeout(() => form.nombre.focus({ preventScroll: true }), 600);
  }
  $$(".js-asunto").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); prepararMensaje(a.dataset.asunto); }));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    ["nombre", "email", "mensaje"].forEach((n) => {
      const el = form[n];
      const valid = el.value.trim() && (n !== "email" || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value));
      el.classList.toggle("is-invalid", !valid);
      if (!valid && ok) { el.focus(); ok = false; }
    });
    if (!ok) return;
    contar("contacto/enviado", `Formulario: ${form.asunto.value}`);
    if (!AJ.email && AJ.whatsapp) {
      const texto = `${form.asunto.value}\n\n${form.mensaje.value.trim()}\n\n— ${form.nombre.value.trim()} (${form.email.value.trim()})`;
      window.open(waLink(texto), "_blank", "noopener");
      return;
    }
    const asunto = `[Web] ${form.asunto.value} — ${form.nombre.value.trim()}`;
    const cuerpo = `${form.mensaje.value.trim()}\n\n—\n${form.nombre.value.trim()}\n${form.email.value.trim()}`;
    location.href = `mailto:${AJ.email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
  });

  /* ---------- Aviso tras pagar en Stripe (?compra=ok) ---------- */
  const gracias = $("#gracias");
  $("#gracias-cerrar").addEventListener("click", () => cerrarDialogo(gracias));
  const revisarCompra = () => {
    const params = new URLSearchParams(location.search);
    if (params.get("compra") === "ok") {
      abrirDialogo(gracias);
      setTimeout(() => contar("compra/completada", "Compra completada"), 1500);
      history.replaceState(null, "", location.pathname);
    }
  };

  /* ---------- Animación de entrada ---------- */
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 })
    : null;
  const observar = () => $$(".reveal:not(.is-visible)").forEach((el) => (io ? io.observe(el) : el.classList.add("is-visible")));

  /* ---------- Arranque ---------- */
  Promise.all([cargar("content/ajustes.json"), cargar("content/obras.json")])
    .then(([ajustes, obras]) => {
      AJ = ajustes || {};
      const usados = new Set();
      OBRAS = (obras || [])
        .filter((o) => o && o.titulo && o.imagen && !o.oculto)
        .map((o) => {
          let id = slug(o.titulo) || "obra", n = 2;
          while (usados.has(id)) id = `${slug(o.titulo)}-${n++}`;
          usados.add(id);
          return { ...o, id, estado: o.estado || "disponible" };
        });
      aplicarAjustes();
      pintarGaleria();
      pintarFiltros();
      activarEstadisticas(AJ.goatcounter);
      const m = location.hash.match(/^#obra-(.+)$/);
      if (m) abrir(decodeURIComponent(m[1]));
      revisarCompra();
    })
    .catch((err) => {
      console.error(err);
      gallery.innerHTML = '<p class="gallery__empty">No se ha podido cargar la obra. Vuelve a intentarlo en unos minutos.</p>';
    })
    .finally(observar);
})();
