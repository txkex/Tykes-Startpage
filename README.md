<div align="center">

<img src="page/icon.png" width="88" alt="">

# Tyke's Startpage

A dotted, animated start page for every new tab.

[![Firefox](https://img.shields.io/badge/Firefox-add--on-8b5cf6)](#install)
[![Chrome / Edge](https://img.shields.io/badge/Chrome%20%2F%20Edge-add--on-8b5cf6)](#install)
[![Windows helper](https://img.shields.io/badge/Windows-helper-8b5cf6)](#install)
[![License: MIT](https://img.shields.io/badge/license-MIT-555)](LICENSE)

**[Download](https://github.com/txkex/Tykes-Startpage/releases/latest)**

</div>

![Screenshot](screenshot.png)

## Features

- Search with bangs (`!yt cats`), typed addresses and link Tab-complete
- Links in groups, edited right on the page
- Alarm-clock time and weather, moon phase, spinning globe
- PC stats, music controls and a visualizer *(helper)*
- Accent colours, rainbow included
- Same settings in every browser *(helper)*

## Install

**Add-on**
- Firefox: open **[TykeStartpage.xpi](https://github.com/txkex/Tykes-Startpage/releases/latest/download/TykeStartpage.xpi)** and click **Add**.
- Chrome / Edge: extract **[tyke-startpage-addon.zip](https://github.com/txkex/Tykes-Startpage/releases/latest/download/tyke-startpage-addon.zip)**, turn on **Developer mode** in `chrome://extensions`, then **Load unpacked**.

**Helper** *(optional: stats, music, synced settings)*
- Run **[TykeStartpage.exe](https://github.com/txkex/Tykes-Startpage/releases/latest/download/TykeStartpage.exe)**. If Windows warns, click **More info > Run anyway**.
- Right-click the tray icon > **Start with Windows**.

Press **/** on a new tab to jump to search.

<details>
<summary><b>Troubleshooting</b></summary>

| Problem | Fix |
| --- | --- |
| Links missing | Start the helper, then open the page once at the address you used before. |
| "helper not running" | Start `TykeStartpage.exe` and check the tray. |
| No GPU stats | NVIDIA only. |
| No music | Play something, in any app. |
| Anything else | See `stats_server.log` next to the exe. |

</details>

<details>
<summary><b>Docker</b></summary>

```
git clone https://github.com/txkex/Tykes-Startpage.git
cd Tykes-Startpage
docker compose up -d --build
```

Open <http://localhost:8787>. Stats work; music doesn't. Options: copy `config.example.json` to `config.json`.

</details>

<details>
<summary><b>Developers</b></summary>

- `page/` is the page and the add-on. `server.py` is the helper.
- `tools/build_exe.py` and `tools/build_addon.py` build into `dist/`.
- Pushing a `v*` tag builds a release. Signed Firefox add-ons need the `AMO_JWT_ISSUER` and `AMO_JWT_SECRET` repo secrets.

</details>

## License

[MIT](LICENSE)
