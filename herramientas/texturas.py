# Convierte las texturas PNG a WebP (más livianas, misma apariencia tras el filtro PS1 de 15 bits).
# Los PNG originales se guardan en fuentes/texturas/ (no se publican). Uso: python herramientas/texturas.py
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent.parent
A, F = R / "public/assets", R / "fuentes/texturas"
F.mkdir(parents=True, exist_ok=True)
antes = despues = 0
for p in sorted(A.glob("*.png")):
    im = Image.open(p)
    alfa = im.mode in ("RGBA", "LA", "P") and "A" in im.convert("RGBA").getbands() and im.convert("RGBA").getextrema()[3][0] < 255
    im = im.convert("RGBA" if alfa else "RGB")
    sal = A / (p.stem + ".webp")
    im.save(sal, "WEBP", quality=84, method=6, exact=True)
    antes += p.stat().st_size; despues += sal.stat().st_size
    print(f"{p.name:28s} {im.size[0]}x{im.size[1]} {'alfa' if alfa else '    '} {p.stat().st_size//1024:4d} -> {sal.stat().st_size//1024:4d} KB")
    p.rename(F / p.name)
print(f"total {antes//1024} KB -> {despues//1024} KB")
