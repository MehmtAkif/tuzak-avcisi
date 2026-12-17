# Basit ikon: koyu zemin üzerinde sarı büyüteç + ünlem. Çalıştırma: python -I araclar/ikon.py
from PIL import Image, ImageDraw
import os
hedef = os.path.join(os.path.dirname(__file__), "..", "eklenti", "ikon")
os.makedirs(hedef, exist_ok=True)
for b in (16, 32, 48, 128):
    k = 4
    s = b * k
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, s - 1, s - 1], radius=s // 5, fill=(29, 29, 31, 255))
    c, r, w = s * 0.42, s * 0.24, max(2, s // 11)
    d.ellipse([c - r, c - r, c + r, c + r], outline=(255, 213, 74, 255), width=w)
    d.line([c + r * 0.72, c + r * 0.72, s * 0.82, s * 0.82], fill=(255, 213, 74, 255), width=int(w * 1.4))
    d.rectangle([c - w * 0.45, c - r * 0.55, c + w * 0.45, c + r * 0.15], fill=(255, 255, 255, 255))
    d.ellipse([c - w * 0.5, c + r * 0.3, c + w * 0.5, c + r * 0.3 + w], fill=(255, 255, 255, 255))
    im.resize((b, b), Image.LANCZOS).save(os.path.join(hedef, f"{b}.png"))
print("tamam")
