(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  const ESTADOS = { disponible: "Disponible", reservado: "Reservado", vendido: "Vendido" };
  const precioTexto = (o) =>
    o.estado === "vendido" ? "Obra vendida" :
    o.precio ? o.precio.toLocaleString("es-ES") + " €" : "Precio a consultar";
  const waLink = (texto) => `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(texto)}`;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- Año del pie ---------- */
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Enlaces de contacto ---------- */
  $$(".js-email").forEach((a) => { a.href = `mailto:${CONTACTO.email}`; a.textContent = CONTACTO.email; });
  $$(".js-whatsapp").forEach((a) => { a.href = waLink("Hola Myriam, he visto tu web y me gustaría hablar contigo."); });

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

  /* ---------- Galería ---------- */
  const gallery = $("#gallery");
  gallery.innerHTML = OBRAS.map((o) => `
    <button class="obra reveal" data-id="${esc(o.id)}" data-cat="${esc(o.categoria)}" data-estado="${esc(o.estado)}"
            aria-label="Ver ${esc(o.titulo)}">
      <div class="obra__frame">
        <img src="${esc(o.imagen)}" alt="${esc(o.titulo)}, ${esc(o.tecnica.toLowerCase())}" loading="lazy">
      </div>
      <div class="obra__info">
        <div>
          <div class="obra__title">${esc(o.titulo)}</div>
          <div class="obra__meta">${esc(o.tecnica)} · ${esc(o.medidas)}</div>
        </div>
        <span class="badge badge--${esc(o.estado)}">${ESTADOS[o.estado] || ""}</span>
      </div>
    </button>`).join("");

  /* ---------- Filtros ---------- */
  $$(".chip").forEach((chip) => chip.addEventListener("click", () => {
    $$(".chip").forEach((c) => c.classList.toggle("is-active", c === chip));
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

  /* ---------- Ficha de obra (modal) ---------- */
  const modal = $("#modal");
  let actual = null;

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
    $("#modal-interes").textContent = o.estado === "vendido" ? "Quiero una obra similar" : "Me interesa esta obra";
    $("#modal-wa").href = waLink(`Hola Myriam, me interesa tu obra "${o.titulo}". ¿Podrías darme más información?`);
    if (typeof modal.showModal === "function") modal.showModal(); else modal.setAttribute("open", "");
    history.replaceState(null, "", `#obra-${o.id}`);
  };
  const cerrar = () => {
    modal.close ? modal.close() : modal.removeAttribute("open");
  };
  modal.addEventListener("close", () => history.replaceState(null, "", location.pathname + location.search));

  gallery.addEventListener("click", (e) => {
    const card = e.target.closest(".obra");
    if (card) abrir(card.dataset.id);
  });
  $(".modal__close").addEventListener("click", cerrar);
  modal.addEventListener("click", (e) => { if (e.target === modal) cerrar(); });

  $("#modal-interes").addEventListener("click", (e) => {
    e.preventDefault();
    cerrar();
    prepararMensaje("Interés en una obra",
      actual.estado === "vendido"
        ? `Hola Myriam, he visto "${actual.titulo}" y me gustaría una obra similar.`
        : `Hola Myriam, me interesa tu obra "${actual.titulo}" (${actual.medidas}). ¿Podrías darme más información?`);
  });

  // Enlace directo a una obra: tuweb.com/#obra-dos-barcas
  const m = location.hash.match(/^#obra-(.+)$/);
  if (m) abrir(decodeURIComponent(m[1]));

  /* ---------- Formulario de contacto ---------- */
  const form = $("#form");
  const prepararMensaje = (asunto, texto) => {
    $("#asunto").value = asunto;
    if (texto) $("#mensaje").value = texto;
    $("#contacto").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    setTimeout(() => form.nombre.focus({ preventScroll: true }), 600);
  };
  $$(".js-asunto").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    prepararMensaje(a.dataset.asunto);
  }));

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
    const asunto = `[Web] ${form.asunto.value} — ${form.nombre.value.trim()}`;
    const cuerpo = `${form.mensaje.value.trim()}\n\n—\n${form.nombre.value.trim()}\n${form.email.value.trim()}`;
    location.href = `mailto:${CONTACTO.email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
  });

  /* ---------- Animación de entrada al hacer scroll ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }
})();
