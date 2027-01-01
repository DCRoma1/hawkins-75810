"""Run after editing assets/quiz.js or assets/stories.js and before publishing.

Keep the question data and engine in the same HTTP response as their markup.
The individual files also support tabs running an earlier release.
"""
import json
from pathlib import Path
import re

site = Path(__file__).resolve().parents[1]
index = site / "index.html"
html = index.read_bytes().decode("utf-8")
version = re.search(r"const release='(hawkins-\d+-\d+)'", (site / "sw.js").read_text(encoding="utf-8"))[1]
html = re.sub(r"hawkins-\d+-\d+", version, html)
for name in ("stories", "quiz"):
    path = f"assets/{name}.js"
    script = (site / path).read_text(encoding="utf-8").strip()
    if re.search(r"</script\b", script, re.I):
        raise ValueError(f"Escape the closing script tag in {path}")
    pattern = rf'<script (?:data-source|src)="{re.escape(path)}\?v={version}">.*?</script>'
    block = f'<script data-source="{path}?v={version}">\n{script}\n</script>'
    html, count = re.subn(pattern, lambda _: block, html, flags=re.S)
    if count != 1:
        raise ValueError(f"Expected one script for {path}, found {count}")
if "const quizBuild='" + version[8:].replace("-", ".") + "'" not in html:
    raise ValueError("Quiz version does not match the service worker")
index.write_bytes(html.encode("utf-8"))

sizes = {}
for directory in (site, site / "assets"):
    for f in directory.iterdir():
        if f.is_file() and not f.name.startswith(".") and f.name not in {"sw.js", "collection.png", "dusk.png"}:
            sizes[f.relative_to(site).as_posix()] = f.stat().st_size
sizes["files.json"] = sizes["index.html"] = 0
(site / "files.json").write_bytes(json.dumps(sizes).encode("utf-8"))
