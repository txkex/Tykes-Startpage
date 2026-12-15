"""Build dist/TykeStartpage.exe: the helper with Python, its packages and the page inside.

    python -m pip install -r tools/requirements-exe.txt
    python tools/build_exe.py

Windows only. The release workflow (.github/workflows/release.yml) runs exactly this.
"""
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# server.py loads these by name at runtime, so PyInstaller can't see them on its own
HIDDEN = [
    "psutil",  # only for "replace the old copy"; CPU / RAM come straight from Windows
    "pyaudiowpatch",
    "winrt.runtime",
    "winrt.windows.foundation",
    "winrt.windows.foundation.collections",
    "winrt.windows.storage.streams",
    "winrt.windows.media.control",
]
# kept out to keep the exe (and its memory use) small: the tray is plain Win32 and the
# visualizer maths is plain Python. Pillow is still needed at build time for the icon.
EXCLUDE = ["tkinter", "numpy", "PIL", "pystray", "six", "unittest", "pydoc", "doctest", "lib2to3"]


def main():
    if sys.platform != "win32":
        sys.exit("TykeStartpage.exe can only be built on Windows.")
    os.chdir(ROOT)
    cmd = [
        sys.executable, "-m", "PyInstaller", "server.py",
        "--name", "TykeStartpage",
        "--onefile",
        "--noconsole",
        "--noconfirm",
        "--clean",
        # absolute: PyInstaller reads relative paths from the --specpath folder
        "--icon", os.path.join(ROOT, "page", "icon.png"),
        "--add-data", os.path.join(ROOT, "page") + os.pathsep + "page",
        "--collect-all", "pyaudiowpatch",
        "--distpath", "dist",
        "--workpath", os.path.join("build", "pyinstaller"),
        "--specpath", "build",
    ]
    for m in HIDDEN:
        cmd += ["--hidden-import", m]
    for m in EXCLUDE:
        cmd += ["--exclude-module", m]
    subprocess.check_call(cmd)
    print("built", os.path.join(ROOT, "dist", "TykeStartpage.exe"))


if __name__ == "__main__":
    main()
