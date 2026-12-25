"""Build portable review copies from a small allowlist, using the standard library."""
from base64 import b64encode
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import json
import re

root = Path(__file__).resolve().parent.parent


def read(name):
    return (root / name).read_text(encoding="utf-8")


def inline_module(name):
    code = read("src/" + name + ".js")
    return re.sub(r"^import .*$|^export ", "", code, flags=re.MULTILINE)


def bundle():
    # These sources have only single-line named imports and named exports.
    model = inline_module("model")
    worker = model + "\n" + inline_module("worker")
    app = inline_module("app").replace(
        "new Worker('./src/worker.js',{type:'module'})",
        "new Worker(URL.createObjectURL(new Blob([" + json.dumps(worker) +
        "],{type:'text/javascript'})))")
    app = app.replace("readResult('repeated')", "Promise.resolve(snapshot)")
    script = "\n".join((model, inline_module("draw"), app))
    assert "./src/worker.js" not in script and "Promise.resolve(snapshot)" in script
    assert "</script" not in script
    page = read("index.html").replace('<link rel="stylesheet" href="style.css">',
                                      "<style>" + read("style.css") + "</style>")
    page = page.replace('<script type="module" src="src/app.js"></script>', "")
    page = page.replace("</body>", "<script>\n(()=>{\nconst snapshot=" +
                        read("results/repeated.json") + "\n" + script + "\n" +
                        """const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot)],{type:'application/json'}))
for(const link of document.querySelectorAll('a[href="results/repeated.json"]')){
  link.href=url
  link.download='repeated.json'
}
})()
</script></body>""")
    for path, mime in [("docs/demo.mp4", "video/mp4"), ("docs/STUDY.md", "text/plain"),
                       ("DISCLOSURES.md", "text/plain")]:
        data = b64encode((root / path).read_bytes()).decode("ascii")
        page = page.replace('href="' + path + '"', 'download="' + Path(path).name +
                            '" href="data:' + mime + ';base64,' + data + '"')
    page = page.replace("Watch the captioned demo", "Download the captioned demo")
    (root / "docs/standalone.html").write_text(page, encoding="utf-8")


def archive():
    paths = ["README.md", "LICENSE", "REUSED.md", "DISCLOSURES.md", "SUBMISSION.md",
             "index.html", "style.css", "run.sh", "test.sh", "package.json",
             "docs/demo.mp4", "docs/STUDY.md", "bench/package.py"]
    for pattern in ("bench/*.mjs", "results/*.json", "src/*.js", "test/*.test.js"):
        paths.extend(sorted(str(p.relative_to(root)) for p in root.glob(pattern)))
    with ZipFile(root / "docs/source.zip", "w") as out:
        for name in paths:
            info = ZipInfo(name)
            info.create_system = 3
            info.external_attr = (0o100755 if name.endswith(".sh") else 0o100644) << 16
            out.writestr(info, (root / name).read_bytes(), compress_type=ZIP_DEFLATED)


if __name__ == "__main__":
    bundle()
    archive()
