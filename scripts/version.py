"""Give the web application and its data the same content-based cache key."""

from hashlib import sha256
from pathlib import Path
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "index.html"


def stamped(html):
    modules = sorted((ROOT / "js").glob("*.js"))
    assets = modules + sorted((ROOT / "data").glob("*.json")) + [ROOT / "css/style.css"]
    digest = sha256()
    for path in assets:
        digest.update(path.relative_to(ROOT).as_posix().encode() + b"\0")
        digest.update(path.read_bytes() + b"\0")
    version = digest.hexdigest()[:12]
    # The entry point gets its own URL. An import map covers nested imports.
    imports = {
        f"./js/{p.name}": f"./js/{p.name}?v={version}"
        for p in modules
        if p.name != "app.js"
    }
    manifest = json.dumps({"imports": imports}, indent=2)
    manifest = "\n".join("      " + line for line in manifest.splitlines())
    html = re.sub(
        r'(css/style\.css|js/app\.js)(?:\?v=[0-9a-f]+)?(?=")',
        lambda m: m[1] + f"?v={version}",
        html,
    )
    html = re.sub(r'    <script type="importmap">.*?</script>\n', "", html, flags=re.S)
    tag = '    <script type="importmap">\n' + manifest + "\n    </script>\n"
    return html.replace("  </head>", tag + "  </head>"), version


if __name__ == "__main__":
    current = INDEX.read_text()
    result, version = stamped(current)
    if "--check" in sys.argv and current != result:
        sys.exit("Run python scripts/version.py to refresh the application cache key.")
    if current != result:
        INDEX.write_text(result)
    print("Release URL", f"https://ihcenebenaicha.github.io/ecoaire/?v={version}")
