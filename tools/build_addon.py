"""Package the page/ folder as the browser add-on.

    python tools/build_addon.py [--version 2.1.0]

Writes build/addon/ (the add-on files, ready to sign or load unpacked) and
dist/tyke-startpage-addon.zip (upload this to addons.mozilla.org or the Chrome Web Store).
--version sets the add-on's version (the release workflow passes the tag, e.g. v2.1.0 -> 2.1.0).
Needs only Python's standard library, so it runs on any OS.
"""
import argparse
import json
import os
import shutil
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = os.path.join(ROOT, "page")
STAGE = os.path.join(ROOT, "build", "addon")
OUT = os.path.join(ROOT, "dist", "tyke-startpage-addon.zip")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--version", help="version to write into manifest.json, e.g. 2.1.0 or v2.1.0")
    a = ap.parse_args()

    shutil.rmtree(STAGE, ignore_errors=True)
    shutil.copytree(PAGE, STAGE)
    mpath = os.path.join(STAGE, "manifest.json")
    with open(mpath, encoding="utf-8") as f:
        man = json.load(f)
    if a.version:
        man["version"] = a.version.lstrip("vV")
        with open(mpath, "w", encoding="utf-8") as f:
            json.dump(man, f, indent=2)
            f.write("\n")

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as z:
        for name in sorted(os.listdir(STAGE)):  # flat folder: manifest.json must sit at the zip's root
            z.write(os.path.join(STAGE, name), name)
    print(f"add-on {man['version']}: {OUT}")


if __name__ == "__main__":
    main()
