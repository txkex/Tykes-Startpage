<div align="center">

<img src="page/icon.png" width="88" alt="">

# Tyke's Startpage

**A dotted, animated start page for every new tab.**<br>
Search, your links, an alarm-clock clock, weather, moon phase and a spinning globe, plus live PC stats and music controls.

[![Firefox add-on](https://img.shields.io/badge/Firefox-add--on-8b5cf6)](#1-the-add-on)
[![Chrome / Edge add-on](https://img.shields.io/badge/Chrome%20%2F%20Edge-add--on-8b5cf6)](#1-the-add-on)
[![Windows helper](https://img.shields.io/badge/Windows-helper-8b5cf6)](#2-the-helper-optional-for-stats-and-music)
[![Docker](https://img.shields.io/badge/Docker-NAS%20%2F%20server-8b5cf6)](#docker-nas--home-server)
[![License: MIT](https://img.shields.io/badge/license-MIT-555)](LICENSE)

**[Install](#install)** &nbsp;·&nbsp; **[Features](#features)** &nbsp;·&nbsp; **[Settings](#settings)** &nbsp;·&nbsp; **[Troubleshooting](#troubleshooting)**

</div>

<br>

![Screenshot of the start page](screenshot.png)

## Two parts, use one or both

| | What you get | Install |
| --- | --- | --- |
| **Browser add-on** | The start page on every new tab: search, links, clock, weather, moon, globe | One click, nothing else needed |
| **Tyke helper** (`TykeStartpage.exe`) | Adds CPU / RAM / GPU stats, music controls and the audio visualizer, and keeps your settings the same in every browser | One download, double-click |

A browser can't see your graphics card or your desktop music apps, so those panels need the helper. Everything else works with just the add-on.

## Features

- **Search** with DuckDuckGo, Google, Brave or your own SearXNG. Click the logo to switch engine.
- **Your links in groups**, edited right on the page or in a link manager in settings.
- **Alarm-clock style clock** with blinking dots, 12 or 24-hour.
- **Weather** in the same alarm-clock digits, from [Open-Meteo](https://open-meteo.com) (no API key needed).
- **Moon phase** and a **globe** you can drag and spin: earth, solar system, Saturn or a black hole.
- **Live PC stats** *(helper)*: CPU, RAM and, for NVIDIA cards, GPU load, VRAM and temperature, on a spinning dotted graphics card whose fans speed up with load.
- **Music panel** *(helper, Windows)*: now playing, album art (square, CD, vinyl or cassette), play / pause / skip, and an audio visualizer.
- **Accent colours**, rainbow included, that recolour the whole page.
- **Settings that follow you**: with the helper running, the add-on, every browser and every address of the page share the same links and colours. Changes apply the moment you make them.
- **Light on your PC**: the helper uses a few MB of RAM and goes idle when no page is looking.

<details>
<summary><b>Search tricks</b></summary>

- **Bangs**: `!yt cats` searches YouTube. Others: `!w` Wikipedia, `!gh` GitHub, `!r` Reddit, `!m` maps, `!g` Google, `!d` DuckDuckGo, `!b` Brave, `!s` SearXNG. A bang on its own opens that site. Bangs also work at the end: `cats !yt`.
- **Addresses**: type `github.com` or `192.168.1.10:8080` and press Enter to go straight there.
- **Your links**: start typing a link's name, then press **Tab** to complete it and **Enter** to open it. Matching links light up as you type.
- Start with `?` to always search (for example `?github.com`). **Esc** clears the box, and **/** jumps to it from anywhere.

</details>

<details>
<summary><b>Editing your links</b></summary>

On the page:

- **Add:** hover a group and click **+ add link**, type an address like `github.com` and press Enter. The name fills itself in.
- **Edit, change the logo, or delete:** right-click a link (or long-press on touch). Deleting can be undone from the message at the bottom.
- **Move:** drag links to reorder them or move them to another group. Drag group names to reorder groups.
- **Add by dragging:** drag a link from another tab, the address bar or your bookmarks onto a group.
- **Groups:** right-click a group name to rename, move or delete it, or to make a new group.

Or in **[settings] > links**: every group and link in one list you can search, rename, re-address, drag to reorder, add to or delete from, or edit everything as text.

</details>

---

## Install

All downloads are on the [latest release page](https://github.com/txkex/Tykes-Startpage/releases/latest).

### 1. The add-on

**Firefox:** download **[TykeStartpage.xpi](https://github.com/txkex/Tykes-Startpage/releases/latest/download/TykeStartpage.xpi)**, then drag the file onto any Firefox window and click **Add**. (Or open `about:addons`, click the gear icon, choose **Install Add-on From File...** and pick it.) When Firefox asks whether to keep the new tab page the add-on set, choose **Keep Changes**.

**Chrome, Edge, Brave, Opera:**

1. Download **[tyke-startpage-addon.zip](https://github.com/txkex/Tykes-Startpage/releases/latest/download/tyke-startpage-addon.zip)** and extract it to a folder you'll keep (not Downloads).
2. Open `chrome://extensions` (Edge: `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and pick the extracted folder.
4. Open a new tab. If the browser asks whether to keep the changed new tab page, keep it.

> Browsers put the cursor in the address bar on a new tab, not in the page. Press **/** (or click the search box) to search with the start page.

### 2. The helper (optional, for stats and music)

1. Download **[TykeStartpage.exe](https://github.com/txkex/Tykes-Startpage/releases/latest/download/TykeStartpage.exe)** and move it somewhere permanent, like `Documents\Tyke`.
2. Double-click it. If Windows shows a blue "Windows protected your PC" box, click **More info**, then **Run anyway**. This happens with any program that isn't from a big publisher.
3. A small icon appears by the clock (click **^** to see hidden icons), and the start page opens at <http://localhost:8787>.
4. Right-click the icon and tick **Start with Windows** so it's always there. It then starts quietly without opening the page.

The add-on finds the helper by itself. Open a new tab and the stats and music panels fill in.

You don't need the add-on to use the helper: <http://localhost:8787> is the same start page. You can set it as your browser's home page instead (see [Home page without the add-on](#home-page-without-the-add-on)).

### Your settings everywhere

When the helper is running, it keeps one shared copy of your links, colors and other settings. The add-on, `localhost:8787`, `tyke.start` and any other browser on your PC all use it, so a change in one shows up in the others. The settings window says **synced with the helper** when this is working.

Without the helper, each browser (and each address) keeps its own separate settings. To copy them by hand: **[settings] > pc helper & backup > [export to a file]** in one place, **[import from a file]** in the other.

The helper saves them in `settings.json` next to `TykeStartpage.exe`. To keep a copy, use **[settings] > pc helper & backup > [export to a file]**.

**Coming from the old version?** Your links are still in your browser, saved under the address you used before (for example `http://localhost:8787` or `http://tyke.start:8787`). Quit the old version (right-click its tray icon > **Quit**), start `TykeStartpage.exe`, and open that same address once. The new page finds your links there and shares them with the helper, and from then on the add-on shows them too.

### The tray icon menu

Right-click the tray icon for:

- **Previous track / Play / pause / Next track**: control whatever music is playing
- **Open start page**: opens the page in your browser
- **View raw stats**: shows the raw CPU, RAM and GPU numbers
- **Start with Windows**: turns auto-start on or off
- **Quit**: stops the helper

### Updating

- **Add-on:** Firefox updates the signed add-on when you install the new `.xpi`. For Chrome, extract the new zip over the old folder and click the reload arrow on `chrome://extensions`.
- **Helper:** right-click the tray icon, click **Quit**, replace `TykeStartpage.exe` with the new one, and double-click it.

### Troubleshooting

| Problem | Fix |
| --- | --- |
| My links are gone / I see the example links | You're on a new address or a new browser and the helper isn't running. See *Coming from the old version?* under [Your settings everywhere](#your-settings-everywhere). |
| Stats or music panel says "helper not running" | Start `TykeStartpage.exe` and check its tray icon is there (click **^** by the clock). |
| No music info or visualizer | Start playing something in Spotify, a browser, or another media app. The visualizer listens to whatever your speakers are playing. |
| No GPU stats | GPU stats only work with NVIDIA graphics cards. CPU and RAM always work. |
| Helper runs on another port or PC | In **[settings] > pc helper & backup > helper on another pc or port**, set **helper address**, for example `http://192.168.1.20:8787`. |
| Double-clicking the exe again does nothing new | It's already running, so it just opens the page. Check the tray icon. |
| Anything else | Open `stats_server.log` next to `TykeStartpage.exe`. Errors are written there. |

---

## Other ways to run it

### From source with Python (Windows)

Use this instead of the `.exe` if you'd rather run the code directly.

1. Install Python from <https://www.python.org/downloads/>. On the installer's first screen, tick **Add python.exe to PATH**.
2. On GitHub click **Code > Download ZIP**, extract it and move the folder somewhere permanent.
3. Double-click `startpage.pyw`. The tray icon appears and the page opens. The first time you open the page, it takes a minute to download the music support it needs (and the visualizer support the first time you turn that on).

### Docker (NAS / home server)

Use this to run the page on an always-on machine. **Docker can show CPU, RAM and (optionally) GPU stats, but not music controls or the visualizer**, because a container can't see your desktop's media session.

```
git clone https://github.com/txkex/Tykes-Startpage.git
cd Tykes-Startpage
docker compose up -d --build
```

Then open <http://localhost:8787>.

- The compose file also publishes port 80, so you can open the page without a port number. Delete that line in `docker-compose.yml` if port 80 is already in use on your machine.
- **NVIDIA GPU stats:** install the NVIDIA Container Toolkit on the host and uncomment the GPU lines in `docker-compose.yml`.
- To use the NAS for stats and your desktop for music, set **music from a different pc** in **[settings] > pc helper & backup** (under *helper on another pc or port*) to your desktop's helper (for example `http://192.168.1.20:8787`), and on the desktop set `host` to `0.0.0.0` and `cors_origin` to the NAS page address (see Server options below).
- Your shared settings are saved in the `data` folder next to `docker-compose.yml`, so rebuilding keeps them.
- To stop it: `docker compose down`. To update: `git pull` then `docker compose up -d --build`.

### Home page without the add-on

- **Chrome:** Settings > *On startup* > *Open a specific page* > *Add a new page* > `http://localhost:8787`. Also turn on *Show home button* under *Appearance* and set it to the same address.
- **Edge:** Settings > *Start, home, and new tabs* > *Open these pages* > *Add a new page* > `http://localhost:8787`.
- **Firefox:** Settings > *Home* > *Homepage and new windows* > *Custom URLs...* > `http://localhost:8787`.

---

## Settings

Click **[settings]** in the top right. Every change applies and saves as you make it; there's no save button.

| Section | What's in it |
|---|---|
| links | every group and link in a list you can edit in place: rename, change addresses, drag (by the ⠿ handle) to reorder or move between groups, add, delete (with undo), and search. Also *edit all links as text*. |
| general | search engine (and your SearXNG address), open in a new tab or this tab, 12/24-hour clock, weather city, units, and showing or hiding the city name |
| appearance | colours (accent, plus clock, moon and album cover, which can follow the accent), link icons, album cover shape, visualizer, globe |
| pc helper & backup | whether the helper is running and what works (stats, graphics card, music, sync), helper address for another PC or port, export / import a file, reset everything (with undo) |

In the links text, `# name` starts a group and each following line is `name url`; lines that can't be read are pointed out under the box.

For example:

```
# streaming
youtube https://youtube.com

# tools
searxng https://your-searxng-address
speedtest https://speedtest.net
```

<details>
<summary><b>Server options (optional)</b></summary>

Most people never need these. To use them, make a file called `config.json` next to `TykeStartpage.exe` (or `server.py`). The easiest way is to copy `config.example.json` and rename the copy to `config.json`. You can also use environment variables.

| Option | Default | What it does |
| --- | --- | --- |
| `host` | `127.0.0.1` (Docker: `0.0.0.0`) | Address to listen on |
| `port` | `8787` | Port to listen on |
| `open_url` | `http://localhost:<port>` | Address the tray's "Open start page" opens, e.g. `http://tyke.start` |
| `settings_file` | `settings.json` next to the helper (Docker: `./data/settings.json`) | Where the shared settings are kept |
| `cors_origin` | none | A page address allowed to use this helper from another host, for when the page runs on a NAS but the music helper runs on your desktop. (The add-on is always allowed.) |

</details>

<details>
<summary><b>Using a custom address like http://tyke.start</b></summary>

Add a line to your hosts file pointing the name at the machine running the page, then open `http://tyke.start`:

```
127.0.0.1 tyke.start
```

On Windows:

1. Press the Start button, type **Notepad**, right-click it and choose **Run as administrator**.
2. In Notepad go to **File > Open**, paste `C:\Windows\System32\drivers\etc` into the address bar and press Enter.
3. Change the file type dropdown (bottom right) from *Text Documents* to **All Files**, then open the file named `hosts`.
4. Add the line above at the bottom, then save.

Note that `http://tyke.start` (with no port number) only works if the page is served on port 80, which the Docker setup does. On Windows, set `"port": 80` in `config.json` or use `http://tyke.start:8787`.

Use your server's IP instead of `127.0.0.1` if the page runs on another machine.

</details>

---

## For developers

<details>
<summary><b>Helper endpoints</b></summary>

| Path | What it returns |
| --- | --- |
| `/` | The start page |
| `/stats` | CPU, RAM and GPU as JSON |
| `/media` | Now playing: title, artist, album art (Windows) |
| `/media/<prev\|play_pause\|next>` | POST to control playback (Windows) |
| `/spectrum` | Live audio bands for the visualizer (Windows) |
| `/settings` | GET / POST the shared page settings |

</details>

<details>
<summary><b>Project layout</b></summary>

| Path | What it is |
| --- | --- |
| `page/` | The start page. This folder is also the add-on (it holds `manifest.json`), so you can load it unpacked while editing. |
| `server.py` | The helper. `startpage.pyw` runs it without a console window. |
| `tools/build_exe.py` | Builds `dist/TykeStartpage.exe` (Windows; first `pip install -r tools/requirements-exe.txt`) |
| `tools/build_addon.py` | Packages the add-on as `dist/tyke-startpage-addon.zip` |
| `.github/workflows/release.yml` | Builds all the downloads when you publish a release |

</details>

<details>
<summary><b>Publishing a release (maintainer)</b></summary>

1. On GitHub open **Releases > Draft a new release**, create a new tag like `v2.0.0`, and click **Publish**.
2. After a few minutes, the **release** workflow attaches `TykeStartpage.exe`, `tyke-startpage-addon.zip` and (once signing is set up) `TykeStartpage.xpi` to the release. The download links above always point at the newest release.

**Firefox signing (one-time setup).** Firefox only installs add-ons signed by Mozilla. Signing is free:

1. Sign in at <https://addons.mozilla.org/developers/addon/api/key/> and generate API credentials.
2. In the GitHub repo open **Settings > Secrets and variables > Actions** and add two secrets: `AMO_JWT_ISSUER` (the "JWT issuer") and `AMO_JWT_SECRET` (the "JWT secret").

From then on each release includes a signed `TykeStartpage.xpi`, which installs in normal Firefox with one click. Each release needs a new version number, because Mozilla won't sign the same version twice.

To list the add-on on the Chrome Web Store or addons.mozilla.org instead, upload `tyke-startpage-addon.zip` from a release.

</details>

## Notes

- Link icons are fetched from DuckDuckGo's icon service, and weather from Open-Meteo, so those two features need internet access.
- The helper only accepts requests from its own page, the add-on, and `cors_origin` if set, so other websites can't press your media buttons.
- The helper is built to stay small, using a few MB of RAM in Task Manager:
  - The tray icon uses plain Windows calls.
  - The visualizer's maths is plain Python, with no numpy.
  - Music info loads only when a page asks for it.
  - Stats sampling stops when no page is looking, and audio capture stops 15 seconds after the visualizer is hidden.
  - Unused memory is handed back to Windows once things go quiet.

## License

Released under the [MIT License](LICENSE).
