/*
  ============================================================
  DATOS DE LA WEB — edita este archivo para cambiar contenidos
  ============================================================
  · CONTACTO: email, WhatsApp e Instagram que usa toda la web.
  · OBRAS: cada cuadro es un bloque { ... }. Para añadir uno,
    copia un bloque, cambia los datos y sube la foto a img/obras/.

  estado: "disponible" | "reservado" | "vendido"
  categoria: "paisaje" | "textura"  (sirve para los filtros)
  precio: número en euros, o null para mostrar "Consultar precio"
*/

const CONTACTO = {
  email: "contacto@myriamarte.com",      // ← PENDIENTE: poner el email real
  whatsapp: "34600000000",                // ← PENDIENTE: prefijo + número, sin espacios ni "+"
  instagram: "myriam_arte_",
};

const OBRAS = [
  {
    id: "dos-barcas",
    titulo: "Dos barcas en la bruma",     // ← PROVISIONAL: revisar títulos, técnica, medidas y año de todas las obras
    imagen: "img/obras/barcas.jpg",
    tecnica: "Técnica mixta sobre lienzo",
    medidas: "100 × 100 cm",
    anio: 2025,
    categoria: "paisaje",
    estado: "disponible",
    precio: null,
    descripcion:
      "Un horizonte casi disuelto entre nubes y agua. Dos pequeñas barcas, tocadas de oro, flotan en un silencio de grises cálidos.",
  },
  {
    id: "aves",
    titulo: "Aves del paraíso",
    imagen: "img/obras/aves.jpg",
    tecnica: "Relieve y textura sobre lienzo",
    medidas: "120 × 110 cm",
    anio: 2025,
    categoria: "textura",
    estado: "disponible",
    precio: null,
    descripcion:
      "Pareja de aves modelada en relieve sobre un fondo tostado. La luz rasante revela cada trazo de la materia.",
  },
  {
    id: "soto",
    titulo: "Bruma en el soto",
    imagen: "img/obras/bosque.jpg",
    tecnica: "Óleo sobre lienzo",
    medidas: "80 × 100 cm",
    anio: 2024,
    categoria: "paisaje",
    estado: "disponible",
    precio: null,
    descripcion:
      "Árboles junto al agua en una mañana de niebla. Verdes suaves y una luz dorada que se filtra entre las hojas.",
  },
  {
    id: "marisma",
    titulo: "Marisma dorada",
    imagen: "img/obras/marisma.jpg",
    tecnica: "Óleo sobre lienzo",
    medidas: "Consultar",
    anio: 2024,
    categoria: "paisaje",
    estado: "disponible",
    precio: null,
    descripcion:
      "La última luz de la tarde sobre los juncos y el agua quieta de la marisma.",
  },
];
