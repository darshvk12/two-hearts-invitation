"""Remakes assets/preview.jpg, the picture shown with the link in WhatsApp. Run it after changing names or dates."""
import pathlib, subprocess, tempfile
from PIL import Image
here = pathlib.Path(__file__).resolve().parent
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
    png = pathlib.Path(t) / "p.png"
    subprocess.run([r"C:\Program Files\Google\Chrome\Application\chrome.exe", "--headless=new", "--hide-scrollbars", "--force-device-scale-factor=1", f"--user-data-dir={t}/p", "--window-size=1200,830", "--virtual-time-budget=8000", f"--screenshot={png}", (here / "preview.html").as_uri()], check=True, capture_output=True, timeout=60)
    out = here.parent / "assets" / "preview.jpg"
    Image.open(png).convert("RGB").crop((0, 0, 1200, 630)).save(out, quality=86, optimize=True)
    print(out.name, out.stat().st_size // 1024, "KB")
