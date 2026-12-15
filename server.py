#!/usr/bin/env python3
"""Tyke helper: serves the start page (page/) plus the live stats and music controls it shows.

The start page also works on its own as a browser add-on (the same page/ folder); this helper
is what adds PC stats and music to it. Runs the same way everywhere:
  Windows (TykeStartpage.exe, or double-click startpage.pyw / this file): tray icon,
      now-playing + media controls, stats. Opens http://localhost:8787
  Docker / NAS: stats only (a container can't see a desktop's media session).

Endpoints (one port, default 8787):
  /            the start page
  /stats       CPU / RAM (psutil) and GPU (nvidia-smi, NVIDIA only)
  /media       now playing: title, artist, album art (Windows)
  /media/<cmd> POST prev | play_pause | next
  /spectrum    live audio bands for the music visualizer (Windows: loopback capture of
               whatever your speakers are playing; installs PyAudioWPatch on first use)
  /settings    GET / POST the page's settings (links, colours...), so the add-on, every browser
               and every address of the page share one copy. Saved to settings.json.

Settings come from environment variables or an optional config.json next to this file:
  host         address to listen on (default 127.0.0.1; the Docker image sets 0.0.0.0)
  port         default 8787
  open_url     address the tray menu opens instead of http://localhost:<port> (e.g. http://tyke.start)
  settings_file  where to keep the shared settings (default settings.json next to this file)
  cors_origin  a page address allowed to use this server from another host, e.g.
               "http://192.168.1.50:8787" (needed when the page is on a NAS but the
               music helper runs on your desktop; set host to 0.0.0.0 there too)
Problems are written to stats_server.log next to this file (or next to the .exe).
Pass --background to start without opening the page (used by "Start with Windows").

Kept small on purpose: on Windows it needs no image, tray or maths libraries, music and audio
only start when a page asks for them, and the work stops again when nobody is looking.
"""
import base64
import gc
import hashlib
import json
import os
import shutil
import signal
import subprocess
import sys
import threading
import time
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

FROZEN = getattr(sys, "frozen", False)  # running as the PyInstaller-built TykeStartpage.exe
# config.json and the log live next to the script / exe; the page files may be bundled inside the exe
HERE = os.path.dirname(os.path.abspath(sys.executable if FROZEN else __file__))
PAGE_DIR = os.path.join(getattr(sys, "_MEIPASS", HERE), "page")
PAGE_FILES = {  # the only files served from page/ (not the add-on manifest)
    "index.html": "text/html; charset=utf-8",
    "startpage.js": "text/javascript; charset=utf-8",
    "icon.png": "image/png",
}
WIN = sys.platform == "win32"
BACKGROUND = "--background" in sys.argv[1:]
NO_WINDOW = getattr(subprocess, "CREATE_NO_WINDOW", 0)  # hides console flashes on Windows
DETACHED = getattr(subprocess, "DETACHED_PROCESS", 0)


def _config():
    try:
        with open(os.path.join(HERE, "config.json"), encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


_cfg = _config()
HOST = os.environ.get("HOST") or _cfg.get("host") or "127.0.0.1"
PORT = int(os.environ.get("PORT") or _cfg.get("port") or 8787)
CORS_ORIGIN = (os.environ.get("CORS_ORIGIN") or _cfg.get("cors_origin") or "").rstrip("/")
# address the tray menu opens (e.g. "http://tyke.start" once that name points at this machine); default localhost
OPEN_URL = (os.environ.get("OPEN_URL") or _cfg.get("open_url") or "").rstrip("/")
SETTINGS_FILE = os.environ.get("SETTINGS_FILE") or _cfg.get("settings_file") or os.path.join(HERE, "settings.json")


def _relaunch_hidden():
    """If running under python.exe on Windows, restart under pythonw.exe and exit."""
    if not WIN or FROZEN:
        return
    exe = sys.executable
    if not exe.lower().endswith("python.exe"):
        return
    pyw = exe[:-len("python.exe")] + "pythonw.exe"
    if os.path.exists(pyw):
        subprocess.Popen([pyw, os.path.abspath(__file__), *sys.argv[1:]], creationflags=DETACHED | NO_WINDOW,
                         close_fds=True)
        sys.exit(0)


_relaunch_hidden()

ICON_B64 = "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"


# ---------- dependency auto-install (Windows double-click convenience) ----------
def log_error():
    try:
        import traceback
        with open(os.path.join(HERE, "stats_server.log"), "a", encoding="utf-8") as f:
            f.write(time.strftime("%Y-%m-%d %H:%M:%S ") + traceback.format_exc() + "\n")
    except Exception:
        pass


def ensure(module, pip_name=None):
    try:
        return __import__(module)
    except ImportError:
        pass
    if FROZEN or not (WIN or os.environ.get("AUTO_INSTALL")):
        return None  # the exe bundles its packages; in Docker they come from requirements.txt
    pkgs = pip_name if isinstance(pip_name, list) else [pip_name or module]
    try:
        subprocess.check_call(
            [sys.executable, "-m", "pip", "install", "--quiet", *pkgs],
            creationflags=NO_WINDOW,
        )
        return __import__(module)
    except Exception:
        return None


# Windows reads CPU / RAM straight from the system (see _win_cpu_ram); elsewhere psutil does it.
psutil = None if WIN else ensure("psutil")
_last_ask = {"stats": 0.0, "any": time.time()}  # when the page last asked, so idle work can stop


# ---------- stats ----------
_stats = {"cpu": None, "ram": None, "gpu": None}
_wake = threading.Event()
_NVSMI = shutil.which("nvidia-smi")


def gpu():
    if not _NVSMI:
        return None
    try:
        q = "name,utilization.gpu,memory.used,memory.total,temperature.gpu"
        out = subprocess.check_output(
            [_NVSMI, f"--query-gpu={q}", "--format=csv,noheader,nounits"],
            text=True, timeout=2, creationflags=NO_WINDOW,
        ).splitlines()[0]
        name, util, mem_used, mem_total, temp = [x.strip() for x in out.split(",")]
        return {
            "name": name,
            "util": float(util),
            "mem_used": float(mem_used),
            "mem_total": float(mem_total),
            "temp": float(temp),
        }
    except Exception:
        return None


def _win_cpu_ram():
    """CPU % over one second and RAM %, straight from Windows (no psutil needed)."""
    import ctypes
    from ctypes import wintypes as W
    k32 = ctypes.windll.kernel32

    class MEMSTAT(ctypes.Structure):
        _fields_ = [("dwLength", W.DWORD), ("dwMemoryLoad", W.DWORD)] + [
            (n, ctypes.c_ulonglong) for n in ("total", "avail", "tpf", "apf", "tv", "av", "aev")]

    def times():
        i, k, u = W.FILETIME(), W.FILETIME(), W.FILETIME()
        k32.GetSystemTimes(ctypes.byref(i), ctypes.byref(k), ctypes.byref(u))
        return [(t.dwHighDateTime << 32) | t.dwLowDateTime for t in (i, k, u)]

    def sample():
        i1, k1, u1 = times()
        time.sleep(1)
        i2, k2, u2 = times()
        busy = (k2 - k1) + (u2 - u1)  # kernel time includes idle time
        cpu = 100.0 * (busy - (i2 - i1)) / busy if busy else 0.0
        m = MEMSTAT()
        m.dwLength = ctypes.sizeof(m)
        k32.GlobalMemoryStatusEx(ctypes.byref(m))
        return round(cpu, 1), round(100.0 * (m.total - m.avail) / m.total, 1)
    return sample


def sampler():
    """Refresh the numbers about every 2s while a page (or the tray tooltip) is looking, so
    requests never block and many tabs share one sample. Sleeps when nobody is looking."""
    cpu_ram = _win_cpu_ram() if WIN else None
    while True:
        if time.time() - _last_ask["stats"] > 20:
            _wake.clear()
            _wake.wait()  # until the next /stats request
        try:
            if cpu_ram:
                _stats["cpu"], _stats["ram"] = cpu_ram()
            elif psutil:
                _stats["cpu"] = psutil.cpu_percent(interval=1)
                _stats["ram"] = psutil.virtual_memory().percent
            _stats["gpu"] = gpu()
        except Exception:
            pass
        time.sleep(1)


def stats_info():
    _last_ask["stats"] = time.time()
    _wake.set()
    return _stats


# ---------- media (Windows "now playing" + controls) ----------
WINRT_PKGS = [
    "winrt-runtime",
    "winrt-Windows.Foundation",
    "winrt-Windows.Foundation.Collections",
    "winrt-Windows.Storage.Streams",
    "winrt-Windows.Media.Control",
]
_W = {}
_loop = None
_art = {"key": None, "data": None, "id": None}


_media_started = threading.Lock()


def _start_media():
    """Load the Windows media API the first time something asks for it."""
    if WIN and _media_started.acquire(blocking=False):
        threading.Thread(target=_media_thread, daemon=True).start()


def _media_thread():
    """Own thread + event loop for the async Windows media API."""
    global _loop
    try:
        import asyncio
        ensure("winrt.windows.media.control", WINRT_PKGS)
        from winrt.windows.media.control import (
            GlobalSystemMediaTransportControlsSessionManager as Manager,
        )
        from winrt.windows.storage.streams import DataReader
    except Exception:
        log_error()
        return
    _W["Manager"], _W["DataReader"], _W["asyncio"] = Manager, DataReader, asyncio
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    _loop = loop
    loop.run_forever()


async def _session():
    if "mgr" not in _W:
        _W["mgr"] = await _W["Manager"].request_async()
    return _W["mgr"].get_current_session()


async def _read_thumb(ref):
    try:
        stream = await ref.open_read_async()
        size = int(stream.size)
        if not size:
            return None
        reader = _W["DataReader"](stream)
        await reader.load_async(size)
        buf = bytearray(size)
        reader.read_bytes(buf)
        return bytes(buf)
    except Exception:
        return None


async def _now_playing():
    s = await _session()
    if not s:
        return {"supported": True, "active": False}
    p = await s.try_get_media_properties_async()
    info = s.get_playback_info()
    out = {
        "supported": True,
        "active": True,
        "title": p.title or "",
        "artist": p.artist or "",
        "album": p.album_title or "",
        "playing": int(info.playback_status) == 4,
        "art": None,
    }
    try:
        t = s.get_timeline_properties()
        out["pos"] = t.position.total_seconds()
        out["dur"] = (t.end_time - t.start_time).total_seconds()
    except Exception:
        pass
    key = f"{out['title']}|{out['artist']}|{out['album']}"
    if p.thumbnail and (_art["key"] != key or not _art["data"]):
        _art["key"] = key
        _art["data"] = await _read_thumb(p.thumbnail)
        _art["id"] = hashlib.md5(key.encode("utf-8", "replace")).hexdigest()[:10]
    if p.thumbnail and _art["key"] == key and _art["data"]:
        out["art"] = "/media/art?k=" + _art["id"]
    return out


async def _control(cmd):
    s = await _session()
    if not s:
        return False
    fn = {
        "play_pause": s.try_toggle_play_pause_async,
        "next": s.try_skip_next_async,
        "prev": s.try_skip_previous_async,
    }[cmd]
    return bool(await fn())


def _run_media(coro):
    return _W["asyncio"].run_coroutine_threadsafe(coro, _loop).result(timeout=4)


def _media_key(cmd):
    import ctypes
    vk = {"prev": 0xB1, "play_pause": 0xB3, "next": 0xB0}[cmd]
    u = ctypes.windll.user32
    u.keybd_event(vk, 0, 0, 0)
    u.keybd_event(vk, 0, 2, 0)


def media_info():
    if not WIN:
        return {"supported": False, "active": False}
    _start_media()
    if _loop is None:
        return {"supported": False, "active": False, "starting": True}
    try:
        return _run_media(_now_playing())
    except Exception:
        return {"supported": True, "active": False}


def media_command(cmd):
    if cmd not in ("prev", "play_pause", "next"):
        return False
    _start_media()
    if _loop is not None:
        try:
            if _run_media(_control(cmd)):
                return True
        except Exception:
            pass
    if WIN:  # fallback: simulate the keyboard media keys
        _media_key(cmd)
        return True
    return False


# ---------- audio spectrum (Windows) ----------
# Feeds the visualizer on the music panel. Starts the first time the page asks for it, does the
# maths only when asked (in plain Python: a 512-point FFT is ~2 ms), and stops after 15 s unasked.
NB = 28
FFT_N = 512
AUDIO_IDLE = 15
_aud = {"state": "off", "bands": [0.0] * NB, "t": 0.0, "raw": None, "raw_t": 0.0, "done_t": 0.0, "asked": 0.0}


def _fft_tables(n):
    import cmath
    import math
    bits = n.bit_length() - 1
    rev = [int(format(i, f"0{bits}b")[::-1], 2) for i in range(n)]
    tw = [cmath.exp(-2j * math.pi * k / n) for k in range(n // 2)]
    win = [0.5 - 0.5 * math.cos(2 * math.pi * i / (n - 1)) for i in range(n)]  # Hann
    return rev, tw, win


def _fft_mag(x, rev, tw):
    """Magnitudes of the first n/2 bins of a radix-2 FFT of the real list x."""
    n = len(x)
    a = [complex(x[i]) for i in rev]
    h = 1
    while h < n:
        step = n // (2 * h)
        for start in range(0, n, 2 * h):
            for k in range(h):
                i, j = start + k, start + k + h
                t = tw[k * step] * a[j]
                a[j] = a[i] - t
                a[i] = a[i] + t
        h *= 2
    return [abs(c) for c in a[: n // 2]]


def _bands(raw, ch, rate, tabs):
    import array
    import math
    rev, tw, win = tabs
    s = array.array("h")
    s.frombytes(raw)
    mono = s[0::ch] if ch > 1 else s
    need = FFT_N * 2
    if len(mono) < need:
        return None
    mono = mono[-need:]
    # halve the sample rate (average pairs): plenty for a 28-bar visualizer, and a smaller FFT
    x = [(mono[2 * i] + mono[2 * i + 1]) * win[i] / 65536.0 for i in range(FFT_N)]
    mag = _fft_mag(x, rev, tw)
    df = rate / 2.0 / FFT_N
    top = min(14000.0, rate / 4.0 * 0.92)
    edges = [40.0 * (top / 40.0) ** (i / NB) for i in range(NB + 1)]
    norm = FFT_N / 4.0
    out = []
    for i in range(NB):
        lo = int(edges[i] / df)
        hi = max(lo + 1, int(edges[i + 1] / df))
        v = max(mag[lo:hi]) / norm if lo < len(mag) else 0.0
        db = 20.0 * math.log10(v + 1e-6) + i * 0.7  # tilt up the highs a little
        out.append(min(1.0, max(0.0, (db + 70.0) / 60.0)))
    return out


def _audio_thread():
    p = stream = None
    try:
        pa = ensure("pyaudiowpatch", "PyAudioWPatch")
        if not (WIN and pa):
            _aud["state"] = "fail"
            return
        p = pa.PyAudio()
        api = p.get_host_api_info_by_type(pa.paWASAPI)
        dev = p.get_device_info_by_index(api["defaultOutputDevice"])
        if not dev.get("isLoopbackDevice"):
            for lb in p.get_loopback_device_info_generator():
                if dev["name"] in lb["name"]:
                    dev = lb
                    break
        rate, ch = int(dev["defaultSampleRate"]), int(dev["maxInputChannels"])
        tabs = _fft_tables(FFT_N)

        def on_audio(data, frames, tinfo, status):
            _aud["raw"], _aud["raw_t"] = data, time.time()  # just keep it; the maths waits for a request
            return (None, pa.paContinue)

        stream = p.open(format=pa.paInt16, channels=ch, rate=rate, input=True,
                        frames_per_buffer=FFT_N * 2, input_device_index=dev["index"],
                        stream_callback=on_audio)
        stream.start_stream()
        _aud["state"] = "ok"
        _aud["calc"] = lambda raw: _bands(raw, ch, rate, tabs)
        while stream.is_active() and time.time() - _aud["asked"] < AUDIO_IDLE:
            time.sleep(1)
        _aud["state"] = "off" if stream.is_active() else "fail"
    except Exception:
        _aud["state"] = "fail"
        log_error()
    finally:
        _aud["calc"], _aud["raw"] = None, None
        for close in (stream and stream.close, p and p.terminate):
            try:
                close and close()
            except Exception:
                pass
        trim_memory()


_aud_lock = threading.Lock()


def spectrum_info():
    _aud["asked"] = time.time()
    if _aud["state"] == "off":
        _aud["state"] = "starting"
        threading.Thread(target=_audio_thread, daemon=True).start()
    with _aud_lock:  # many tabs asking at once: work it out once per block of audio
        calc, raw, rt = _aud.get("calc"), _aud["raw"], _aud["raw_t"]
        if calc and raw and rt > _aud["done_t"]:
            try:
                b = calc(raw)
                if b:
                    _aud["bands"], _aud["t"] = b, rt
            except Exception:
                pass
            _aud["done_t"] = rt
    # The loopback stream sends nothing while the PC is silent, so stale data means silence.
    live = time.time() - _aud["t"] < 0.3
    return {"ok": _aud["state"] == "ok", "starting": _aud["state"] == "starting",
            "bands": _aud["bands"] if live else [0.0] * NB}


# ---------- memory ----------
def trim_memory():
    """Give memory that isn't being used back to Windows (it comes back if it's needed)."""
    gc.collect()
    if WIN:
        try:
            import ctypes
            k32 = ctypes.windll.kernel32
            k32.GetCurrentProcess.restype = ctypes.c_void_p
            k32.SetProcessWorkingSetSize.argtypes = [ctypes.c_void_p, ctypes.c_size_t, ctypes.c_size_t]
            k32.SetProcessWorkingSetSize(k32.GetCurrentProcess(), ctypes.c_size_t(-1), ctypes.c_size_t(-1))
        except Exception:
            pass


def housekeeper():
    """Trim once things have settled after start, and again whenever pages have gone quiet."""
    time.sleep(15)
    trim_memory()
    trimmed = time.time()
    while True:
        time.sleep(30)
        quiet = time.time() - _last_ask["any"] > 60
        if quiet and _last_ask["any"] > trimmed:
            trim_memory()
            trimmed = time.time()


# ---------- shared page settings ----------
SETTINGS_MAX = 4 * 1024 * 1024  # uploaded link logos are stored inline, so allow a few MB
_settings_lock = threading.Lock()


def load_settings():
    try:
        with open(SETTINGS_FILE, encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return None
    except Exception:
        log_error()
        return None


def save_settings(data):
    """Write to a temporary file first, so a crash never leaves a half-written settings.json."""
    with _settings_lock:
        os.makedirs(os.path.dirname(os.path.abspath(SETTINGS_FILE)), exist_ok=True)
        tmp = SETTINGS_FILE + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False)
        os.replace(tmp, SETTINGS_FILE)


# ---------- http ----------
def _extension_origin(o):
    """The start page add-on's new tab page (Firefox, Chrome, Edge, Brave...)."""
    return o.startswith(("moz-extension://", "chrome-extension://", "extension://"))


class Handler(BaseHTTPRequestHandler):
    def _cors_ok(self, o):
        return bool(o) and (o == CORS_ORIGIN or _extension_origin(o))

    def _origin_allowed(self):
        """Browsers send Origin on cross-site requests. Accept our own page, the add-on and
        cors_origin only, so a random website can't poke the media buttons."""
        o = (self.headers.get("Origin") or "").rstrip("/")
        return not o or urlparse(o).netloc == self.headers.get("Host") or self._cors_ok(o)

    def _send(self, body, ctype="application/json", code=200):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        o = (self.headers.get("Origin") or "").rstrip("/")
        if self._cors_ok(o):
            self.send_header("Access-Control-Allow-Origin", o)
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Vary", "Origin")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def do_OPTIONS(self):
        self._send(b"")

    def do_GET(self):
        _last_ask["any"] = time.time()
        path = urlparse(self.path).path.rstrip("/") or "/"
        name = "index.html" if path in ("/", "/startpage.html") else path.lstrip("/")
        if name in PAGE_FILES:
            try:
                with open(os.path.join(PAGE_DIR, name), "rb") as f:
                    self._send(f.read(), PAGE_FILES[name])
            except OSError:
                self._send(b"page/" + name.encode() + b" not found", "text/plain", 404)
        elif path == "/stats":
            self._send(json.dumps(stats_info()).encode())
        elif path == "/media":
            self._send(json.dumps(media_info()).encode())
        elif path == "/spectrum":
            self._send(json.dumps(spectrum_info()).encode())
        elif path == "/settings":
            self._send(json.dumps({"settings": load_settings()}).encode())
        elif path == "/media/art":
            data = _art["data"]
            if not data:
                self._send(b"", code=404)
                return
            self._send(data, "image/png" if data[:4] == b"\x89PNG" else "image/jpeg")
        else:
            self._send(b"not found", "text/plain", 404)

    do_HEAD = do_GET

    def do_POST(self):
        path = urlparse(self.path).path.rstrip("/")
        if not self._origin_allowed():
            self._send(b"{}", code=403)
        elif path.startswith("/media/"):
            self._send(json.dumps({"ok": media_command(path.split("/")[-1])}).encode())
        elif path == "/settings":
            n = int(self.headers.get("Content-Length") or 0)
            if not 0 < n <= SETTINGS_MAX:
                self._send(b'{"ok": false}', code=413)
                return
            try:
                data = json.loads(self.rfile.read(n).decode("utf-8"))
                if not isinstance(data, dict) or not isinstance(data.get("links"), str):
                    raise ValueError("not page settings")
                save_settings(data)
                self._send(b'{"ok": true}')
            except Exception:
                log_error()
                self._send(b'{"ok": false}', code=400)
        else:
            self._send(b"{}", code=404)

    def log_message(self, *args):
        pass


# ---------- tray (Windows) ----------
def _run_key():
    import winreg
    return winreg.OpenKey(
        winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Run",
        0, winreg.KEY_ALL_ACCESS,
    )


def startup_enabled():
    if not WIN:
        return False
    import winreg
    try:
        with _run_key() as k:
            winreg.QueryValueEx(k, "StartpageStats")
            return True
    except OSError:
        return False


def _startup_command():
    if FROZEN:
        return f'"{sys.executable}" --background'
    exe = sys.executable
    pyw = exe[:-len("python.exe")] + "pythonw.exe" if exe.lower().endswith("python.exe") else exe
    if os.path.exists(pyw):
        exe = pyw
    return f'"{exe}" "{os.path.abspath(__file__)}" --background'


def refresh_startup():
    """Older versions started without --background, which would now pop the page open every
    time the PC turns on. Add it to an existing "Start with Windows" entry, but only one that
    launches this same copy (never repoint an entry that belongs to another copy)."""
    if not (WIN and startup_enabled()):
        return
    import winreg
    me = os.path.abspath(sys.executable if FROZEN else __file__).lower()
    try:
        with _run_key() as k:
            cur = winreg.QueryValueEx(k, "StartpageStats")[0]
            if me in cur.lower() and "--background" not in cur:
                winreg.SetValueEx(k, "StartpageStats", 0, winreg.REG_SZ, cur + " --background")
    except OSError:
        log_error()


def toggle_startup():
    import winreg
    with _run_key() as k:
        if startup_enabled():
            winreg.DeleteValue(k, "StartpageStats")
        else:
            winreg.SetValueEx(k, "StartpageStats", 0, winreg.REG_SZ, _startup_command())


def page_url():
    return (OPEN_URL or f"http://localhost:{PORT}") + "/"


def run_tray():
    """Tray icon and menu with plain Win32 calls (no image or tray libraries to load).
    Blocks until Quit."""
    import ctypes
    from ctypes import wintypes as W
    u32, sh, k32 = ctypes.windll.user32, ctypes.windll.shell32, ctypes.windll.kernel32
    base = OPEN_URL or f"http://localhost:{PORT}"
    LRESULT = ctypes.c_ssize_t
    WNDPROC = ctypes.WINFUNCTYPE(LRESULT, W.HWND, W.UINT, W.WPARAM, W.LPARAM)

    class WNDCLASSW(ctypes.Structure):
        _fields_ = [("style", W.UINT), ("lpfnWndProc", WNDPROC), ("cbClsExtra", ctypes.c_int),
                    ("cbWndExtra", ctypes.c_int), ("hInstance", W.HINSTANCE), ("hIcon", W.HICON),
                    ("hCursor", W.HANDLE), ("hbrBackground", W.HBRUSH), ("lpszMenuName", W.LPCWSTR),
                    ("lpszClassName", W.LPCWSTR)]

    class NOTIFYICONDATAW(ctypes.Structure):
        _fields_ = [("cbSize", W.DWORD), ("hWnd", W.HWND), ("uID", W.UINT), ("uFlags", W.UINT),
                    ("uCallbackMessage", W.UINT), ("hIcon", W.HICON), ("szTip", W.WCHAR * 128),
                    ("dwState", W.DWORD), ("dwStateMask", W.DWORD), ("szInfo", W.WCHAR * 256),
                    ("uVersion", W.UINT), ("szInfoTitle", W.WCHAR * 64), ("dwInfoFlags", W.DWORD),
                    ("guidItem", ctypes.c_ubyte * 16), ("hBalloonIcon", W.HICON)]

    u32.DefWindowProcW.argtypes = [W.HWND, W.UINT, W.WPARAM, W.LPARAM]
    u32.DefWindowProcW.restype = LRESULT
    u32.CreateWindowExW.argtypes = [W.DWORD, W.LPCWSTR, W.LPCWSTR, W.DWORD, ctypes.c_int, ctypes.c_int,
                                    ctypes.c_int, ctypes.c_int, W.HWND, W.HMENU, W.HINSTANCE, W.LPVOID]
    u32.CreateWindowExW.restype = W.HWND
    u32.CreateIconFromResourceEx.argtypes = [ctypes.c_char_p, W.DWORD, W.BOOL, W.DWORD, ctypes.c_int,
                                             ctypes.c_int, W.UINT]
    u32.CreateIconFromResourceEx.restype = W.HICON
    u32.CreatePopupMenu.restype = W.HMENU
    u32.AppendMenuW.argtypes = [W.HMENU, W.UINT, ctypes.c_size_t, W.LPCWSTR]
    u32.SetMenuDefaultItem.argtypes = [W.HMENU, W.UINT, W.UINT]
    u32.TrackPopupMenu.argtypes = [W.HMENU, W.UINT, ctypes.c_int, ctypes.c_int, ctypes.c_int, W.HWND, W.LPVOID]
    u32.DestroyMenu.argtypes = [W.HMENU]
    u32.SetForegroundWindow.argtypes = [W.HWND]
    u32.PostMessageW.argtypes = [W.HWND, W.UINT, W.WPARAM, W.LPARAM]
    u32.DestroyWindow.argtypes = [W.HWND]
    sh.Shell_NotifyIconW.argtypes = [W.DWORD, ctypes.POINTER(NOTIFYICONDATAW)]
    k32.GetModuleHandleW.restype = W.HMODULE

    WM_DESTROY, WM_NULL, CALLBACK = 0x0002, 0x0000, 0x8001  # CALLBACK = WM_APP + 1
    WM_LBUTTONUP, WM_RBUTTONUP = 0x0202, 0x0205
    NIM_ADD, NIM_MODIFY, NIM_DELETE = 0, 1, 2
    NIF_MESSAGE, NIF_ICON, NIF_TIP = 1, 2, 4
    MF_SEPARATOR, MF_CHECKED = 0x800, 0x8
    TASKBAR_CREATED = u32.RegisterWindowMessageW("TaskbarCreated")  # Explorer restarted

    def open_page():
        webbrowser.open(base + "/")

    def toggle():
        try:
            toggle_startup()
        except OSError:
            log_error()

    menu = [  # (label, action); None = separator
        ("Previous track", lambda: media_command("prev")),
        ("Play / pause", lambda: media_command("play_pause")),
        ("Next track", lambda: media_command("next")),
        None,
        ("Open start page", open_page),
        ("View raw stats", lambda: webbrowser.open(base + "/stats")),
        ("Start with Windows", toggle),
        None,
        ("Quit", None),
    ]

    png = base64.b64decode(ICON_B64)
    size = u32.GetSystemMetrics(49) or 16  # SM_CXSMICON: the tray's icon size
    hicon = u32.CreateIconFromResourceEx(png, len(png), True, 0x00030000, size, size, 0)
    del png
    nid = NOTIFYICONDATAW()
    nid.cbSize = ctypes.sizeof(nid)
    nid.uID = 1
    nid.uFlags = NIF_MESSAGE | NIF_ICON | NIF_TIP
    nid.uCallbackMessage = CALLBACK
    nid.hIcon = hicon
    nid.szTip = "Tyke helper"

    def show_menu(hwnd):
        hm = u32.CreatePopupMenu()
        for i, item in enumerate(menu, 1):
            if item is None:
                u32.AppendMenuW(hm, MF_SEPARATOR, 0, None)
            else:
                checked = item[0] == "Start with Windows" and startup_enabled()
                u32.AppendMenuW(hm, MF_CHECKED if checked else 0, i, item[0])
        u32.SetMenuDefaultItem(hm, 5, False)  # "Open start page", shown in bold
        pt = W.POINT()
        u32.GetCursorPos(ctypes.byref(pt))
        u32.SetForegroundWindow(hwnd)  # so the menu closes when you click elsewhere
        pick = u32.TrackPopupMenu(hm, 0x0100 | 0x0002 | 0x0080, pt.x, pt.y, 0, hwnd, None)  # RETURNCMD
        u32.PostMessageW(hwnd, WM_NULL, 0, 0)
        u32.DestroyMenu(hm)
        if pick:
            label, action = menu[pick - 1]
            if action is None:
                u32.DestroyWindow(hwnd)
            else:
                threading.Thread(target=action, daemon=True).start()

    def wndproc(hwnd, msg, wp, lp):
        if msg == CALLBACK:
            if lp == WM_LBUTTONUP:
                threading.Thread(target=open_page, daemon=True).start()
            elif lp == WM_RBUTTONUP:
                show_menu(hwnd)
            return 0
        if msg == TASKBAR_CREATED:
            sh.Shell_NotifyIconW(NIM_ADD, ctypes.byref(nid))
            return 0
        if msg == WM_DESTROY:
            sh.Shell_NotifyIconW(NIM_DELETE, ctypes.byref(nid))
            u32.PostQuitMessage(0)
            return 0
        return u32.DefWindowProcW(hwnd, msg, wp, lp)

    proc = WNDPROC(wndproc)  # kept referenced for as long as the window lives
    hinst = k32.GetModuleHandleW(None)
    wc = WNDCLASSW()
    wc.lpfnWndProc = proc
    wc.hInstance = hinst
    wc.lpszClassName = "TykeHelperTray"
    if not u32.RegisterClassW(ctypes.byref(wc)):
        raise OSError("couldn't register the tray window")
    hwnd = u32.CreateWindowExW(0, wc.lpszClassName, "Tyke helper", 0, 0, 0, 0, 0, None, None, hinst, None)
    nid.hWnd = hwnd
    if not sh.Shell_NotifyIconW(NIM_ADD, ctypes.byref(nid)):
        u32.DestroyWindow(hwnd)
        raise OSError("couldn't add the tray icon")

    def update_tooltip():
        shown = None
        while True:
            fresh = time.time() - _last_ask["stats"] < 20
            cpu, ram = _stats["cpu"], _stats["ram"]
            tip = (f"Tyke helper  |  CPU {cpu:.0f}%  RAM {ram:.0f}%"
                   if fresh and cpu is not None and ram is not None else "Tyke helper")
            if tip != shown:
                nid.szTip = tip
                sh.Shell_NotifyIconW(NIM_MODIFY, ctypes.byref(nid))
                shown = tip
            time.sleep(3)

    threading.Thread(target=update_tooltip, daemon=True).start()
    msg = W.MSG()
    while u32.GetMessageW(ctypes.byref(msg), None, 0, 0) > 0:
        u32.TranslateMessage(ctypes.byref(msg))
        u32.DispatchMessageW(ctypes.byref(msg))


def _whats_on_port():
    """Who has our port: "new" (this version, already running), "old" (a start page from before
    shared settings), or "other" (some other program)."""
    import urllib.error
    import urllib.request
    base = f"http://127.0.0.1:{PORT}"
    try:
        urllib.request.urlopen(base + "/settings", timeout=3).read()
        return "new"
    except urllib.error.HTTPError as e:
        if e.code == 404:
            try:
                urllib.request.urlopen(base + "/stats", timeout=3).read()
                return "old"
            except Exception:
                pass
    except Exception:
        pass
    return "other"


def _ask(text, title="Tyke's Startpage", yes_no=False):
    import ctypes
    flags = 0x4 | 0x20 if yes_no else 0x30  # yes/no + question icon, or ok + warning icon
    return ctypes.windll.user32.MessageBoxW(None, text, title, flags | 0x10000) == 6  # 6 = Yes


def _stop_port_owner():
    """Stop the process listening on our port (only after the user said yes). True if it stopped."""
    try:
        import psutil  # only needed here, so it's not loaded the rest of the time
        pids = {c.pid for c in psutil.net_connections("tcp")
                if c.laddr and c.laddr.port == PORT and c.status == psutil.CONN_LISTEN and c.pid}
        procs = [psutil.Process(pid) for pid in pids if pid != os.getpid()]
        for pr in procs:
            pr.terminate()
        psutil.wait_procs(procs, timeout=5)
        time.sleep(0.5)
        return bool(procs)
    except Exception:
        log_error()
        return False


def _take_over_startup():
    """After replacing an old copy: point "Start with Windows" at this copy instead."""
    if startup_enabled():
        import winreg
        try:
            with _run_key() as k:
                winreg.SetValueEx(k, "StartpageStats", 0, winreg.REG_SZ, _startup_command())
        except OSError:
            log_error()


def _listen():
    try:
        return ThreadingHTTPServer((HOST, PORT), Handler)
    except OSError:
        log_error()
    print(f"could not listen on {HOST}:{PORT} (already running?)", file=sys.stderr, flush=True)
    if not WIN or BACKGROUND:
        sys.exit(1)
    who = _whats_on_port()
    if who == "new":  # double-clicked again while running: just show the page
        webbrowser.open(page_url())
        sys.exit(0)
    if who == "old":
        if not _ask("An older version of Tyke's Startpage is still running.\n\n"
                    "Close it and use this version instead? Your links are kept. "
                    "(\"Start with Windows\" will start this version from now on.)", yes_no=True):
            sys.exit(0)
        if _stop_port_owner():
            try:
                srv = ThreadingHTTPServer((HOST, PORT), Handler)
                _take_over_startup()
                return srv
            except OSError:
                log_error()
        _ask(f"Couldn't close the older version. Quit it from its tray icon "
             f"(click ^ by the clock, right-click it, Quit), then open this again.")
        sys.exit(1)
    _ask(f"Port {PORT} is being used by another program, so the start page can't start.\n\n"
         f"Close that program, or set a different \"port\" in config.json next to this file.")
    sys.exit(1)


def main():
    srv = _listen()
    srv.daemon_threads = True
    server = threading.Thread(target=srv.serve_forever, daemon=True)
    server.start()
    threading.Thread(target=sampler, daemon=True).start()
    threading.Thread(target=housekeeper, daemon=True).start()
    print(f"startpage on http://{HOST}:{PORT}", flush=True)
    if WIN:
        refresh_startup()
        if not BACKGROUND:
            webbrowser.open(page_url())

    if WIN:
        try:
            run_tray()  # blocks until Quit
            return
        except Exception:
            log_error()
    # No tray (Docker, Linux, or tray unavailable): run until told to stop.
    stop = lambda *_: threading.Thread(target=srv.shutdown, daemon=True).start()
    signal.signal(signal.SIGINT, stop)
    signal.signal(signal.SIGTERM, stop)  # lets `docker stop` end immediately
    while server.is_alive():
        server.join(1)


if __name__ == "__main__":
    main()
