#!/usr/bin/env python3
"""Let theattn.com stories live in news/YYYY/MM/ as well as news/.
Run from the repo root:  python month_folders.py
"""
from pathlib import Path

PATCHES = {
    "build/build-manifest.mjs": [
        ("""fs.readdirSync(DIR)
  .filter(f => /^\\d{10}\\.html$/.test(f))
  .sort().reverse()""",
         """fs.readdirSync(DIR, { recursive: true })
  .map(f => f.replaceAll('\\\\', '/'))
  .filter(f => /^(\\d{4}\\/\\d{2}\\/)?\\d{10}\\.html$/.test(f))
  .sort((a, b) => b.slice(-15).localeCompare(a.slice(-15)))"""),
        ("const id = f.replace('.html', '');", "const id = f.slice(-15, -5);"),
    ],
    ".github/workflows/pages.yml": [
        ("'news/*.html'", "'news/**/*.html'"),
    ],
    "news/temp.html": [
        ("https://theattn.com/news/YYMMDDHHMM.html",
         "https://theattn.com/news/YYYY/MM/YYMMDDHHMM.html"),
    ],
}


def main():
    results = {}
    # Check every file first, so nothing is half-patched
    for name, changes in PATCHES.items():
        path = Path(name)
        if not path.is_file():
            raise SystemExit(f"Missing {name}. Run this from the repo root. Nothing changed.")
        raw = path.read_bytes().decode("utf-8")
        crlf = "\r\n" in raw
        text = raw.replace("\r\n", "\n")
        changed = False
        for old, new in changes:
            if new in text:
                continue  # already applied
            if text.count(old) != 1:
                raise SystemExit(f"{name}: expected text not found. Nothing changed.")
            text = text.replace(old, new)
            changed = True
        if changed:
            results[path] = text.replace("\n", "\r\n") if crlf else text

    for path, text in results.items():
        path.write_bytes(text.encode("utf-8"))
        print(f"Updated {path.as_posix()}")
    if not results:
        print("Already up to date.")


if __name__ == "__main__":
    main()
