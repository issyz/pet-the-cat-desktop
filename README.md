# Pet the Cat — Desktop

A desktop app for petting a cat, built with [Tauri 2](https://tauri.app) and TypeScript.
Available for macOS, Windows and Linux.

Stroke the head and back, pull the tail outward to stretch it, pick one of 13 coats,
adjust size and width, toggle cat sounds, moonlight theme and fullscreen.
Keyboard: <kbd>Space</kbd> strokes the back, <kbd>T</kbd> pulls the tail.

Gentle strokes invite a head rub, a raised back and a gradually louder purr.
Fast rubbing or pulling the tail can elicit a swish and a protest instead.
The speaker button enables both purring and occasional meows (off by default).

## Website

The [website](website/) directory contains the ready-to-host web version.
Publish its contents at the root of any static site or in a subdirectory.
For a local preview, run `python3 -m http.server 8000 --directory website`
and open [localhost:8000](http://localhost:8000/). Rebuild with `npm run build:website`.

## Install

Grab the installer for your OS from the [Releases](../../releases) page. All builds are
produced by CI (see [`release.yml`](../../actions/workflows/release.yml)) and are **unsigned /
not notarized**, so each OS needs a one-time confirmation on first launch.

### macOS

Universal `.dmg` (Apple silicon and Intel, macOS 12+). Open it and drag **Pet the Cat** into Applications.

- macOS 15+: open the app once, then System Settings → Privacy & Security → **Open Anyway**.
- macOS 12–14: right-click the app → **Open** → **Open**.
- If macOS says the app is damaged: `xattr -cr "/Applications/Pet the Cat.app"`.

### Windows

`.msi` or `.exe` (NSIS) installer, x64. Windows SmartScreen will warn about an unknown
publisher: click **More info → Run anyway**. Requires the WebView2 runtime, which ships with
Windows 10/11 (the installer fetches it if missing).

### Linux

`.AppImage` (portable), `.deb` (Debian/Ubuntu) or `.rpm` (Fedora), x64.

```bash
chmod +x "Pet the Cat_0.2.0_amd64.AppImage" && ./"Pet the Cat_0.2.0_amd64.AppImage"
# or
sudo dpkg -i "Pet the Cat_0.2.0_amd64.deb"
```

Needs a WebKitGTK 4.1 runtime (`libwebkit2gtk-4.1-0`), present on most current desktops.

## Develop

```bash
npm install
npm run tauri dev
```

## Build

```bash
npm run tauri build                                         # current platform
npx tauri build --target universal-apple-darwin --bundles dmg   # macOS universal .dmg
```

Each OS must be built on itself — Tauri bundlers can't cross-compile. The
[`release`](../../actions/workflows/release.yml) workflow builds macOS, Windows and Linux on
their own runners; push a `v*` tag to produce a GitHub Release with every installer attached.

Image assets in `public/assets` are original, generated for this project;
`scripts/prepare_assets.py` turns the raw green-screen renders into the WebP files.

The bundled WAVs are filtered excerpts of two public-domain recordings from
Wikimedia Commons: [Purring cat](https://commons.wikimedia.org/wiki/File:Purring_cat.oga)
by Mysid (crossfaded for looping) and
[Meow of a pleading cat](https://commons.wikimedia.org/wiki/File:Meow_of_a_pleading_cat.oga)
by Heismark (three separate calls). Playback is offline.
