"""Repaints the artwork: python make.py [name ...]   (needs Chrome and Pillow)"""
import concurrent.futures as cf, re, subprocess, sys, tempfile, pathlib
from PIL import Image, ImageFilter
here = pathlib.Path(__file__).resolve().parent
chrome = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
src = (here / "paint.js").read_text(encoding="utf-8")
sizes = {a or b: (int(w), int(h)) for a, b, w, h in re.findall(r'(?:"([\w-]+)"|(\w+)): \[(\d+), (\d+)', src.split("const SIZES")[1])}
def paint(n):
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
        w, h = sizes[n]; png = pathlib.Path(t) / (n + ".png")
        subprocess.run([chrome, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "--default-background-color=00000000", f"--user-data-dir={t}/p", f"--window-size={w},{h+200}", "--virtual-time-budget=20000", f"--screenshot={png}", f"{(here/'paint.html').as_uri()}?name={n}"], check=True, capture_output=True, timeout=180)
        im = Image.open(png).convert("RGBA").crop((0, 0, w, h))
        if n == "clouds":  # flat colour + smooth alpha, so no blotchy pixels
            soft = im.getchannel("A").filter(ImageFilter.GaussianBlur(7)); im = Image.new("RGBA", im.size, (255, 238, 208, 255)); im.putalpha(soft)
        im.save(here.parent / "art" / f"{n}.webp", quality=86, method=6); print(n, (here.parent/"art"/f"{n}.webp").stat().st_size // 1024, "KB")

with cf.ThreadPoolExecutor(4) as ex: list(ex.map(paint, sys.argv[1:] or sizes))
