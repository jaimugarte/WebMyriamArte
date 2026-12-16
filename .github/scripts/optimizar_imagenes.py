"""Reduce fotos grandes: lado mayor máx. 1800 px, JPEG/WebP calidad 85, respeta la rotación del móvil.
Mantiene el mismo nombre de archivo para no romper los enlaces del contenido."""
import sys
from pathlib import Path
from PIL import Image, ImageOps

MAX_LADO = 1800
MAX_BYTES = 450_000

for ruta in Path(sys.argv[1] if len(sys.argv) > 1 else "img").rglob("*"):
    ext = ruta.suffix.lower()
    if ext not in {".jpg", ".jpeg", ".png", ".webp"}:
        continue
    with Image.open(ruta) as im:
        grande = max(im.size) > MAX_LADO
        pesado = ruta.stat().st_size > MAX_BYTES
        if not (grande or pesado):
            continue
        im = ImageOps.exif_transpose(im)
        im.thumbnail((MAX_LADO, MAX_LADO), Image.LANCZOS)
        if ext in {".jpg", ".jpeg"}:
            im.convert("RGB").save(ruta, "JPEG", quality=85, optimize=True, progressive=True)
        elif ext == ".webp":
            im.save(ruta, "WEBP", quality=85)
        else:
            im.save(ruta, "PNG", optimize=True)
    print(f"Optimizada: {ruta} ({ruta.stat().st_size // 1024} KB)")
