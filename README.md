# RexPath

RexPath is a Chrome extension that generates XPath expressions for any
element on a web page. Originally written by Stuart C. Robinson, it is
shipped here as an unpacked extension you can load into Chrome.

> "King of the xPath generators!"

## Features

- Right-click any element to capture an XPath for it.
- Multiple XPath flavours: short, full, core, skeleton, localFull.
- Element Picker UI for visually selecting nodes (ships as
  `epicker.html`).
- Popup with quick access to picker and common actions.

## Install (unpacked)

RexPath targets Manifest V3.

1. Open `chrome://extensions`.
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and pick this directory.
4. If Chrome still has a stale copy of the extension cached, click
   **Remove** first and then re-load the folder.

Minimum Chrome version: 102.

## Usage

- **Right-click context menu**: hover over an element on a page and use
  the RexPath entry to copy its XPath to the clipboard.
- **Element Picker**: open the toolbar action popup, then choose the
  picker to visually select nodes; the picker is rendered inside an
  embedded `epicker.html` frame.

## Project layout

```
manifest.json         Manifest V3 entry point.
background.js         MV3 service worker. Imports the same scripts that
                      background.html used to load.
background.html       Legacy (MV2) background page. Kept for reference;
                      no longer referenced by the manifest.
popup.html            Toolbar action popup.
epicker.html          Element picker UI, embedded as an iframe.
assets/               Local asset cache (filter checksums, etc.).
img/                  Icons used by the manifest and toolbar.
js/                   Application scripts. Background scripts are loaded
                      via importScripts() in background.js.
lib/                  Third-party libraries (punycode, publicsuffixlist,
                      yamd5).
LICENSE.txt           GNU GPL v3.
```

## MV3 changes from the original

The original extension was a Manifest V2 extension. The following
adjustments were made so it runs as an MV3 service worker:

- `manifest.json` upgraded from `manifest_version: 2` to `3`.
- `background.page` replaced with `background.service_worker` pointing
  at the new top-level `background.js`.
- Host permissions moved from `permissions` to `host_permissions`.
- `chrome.browserAction` calls switched to `chrome.action`.
- `chrome.tabs.executeScript` calls switched to
  `chrome.scripting.executeScript`.
- `XMLHttpRequest` usage replaced with `fetch` (XHR is unavailable in
  service workers).
- `window`/`document` references guarded so files can still load in
  contexts that do not expose the DOM (service worker).
- Content-script messaging port auto-reconnects when the service worker
  is unloaded and reloaded, to avoid "Extension context invalidated".

## Troubleshooting

- **Menu entry missing after install.** The service worker registers the
  context menu on `install`, `onInstalled`, and `onStartup`. If you
  don't see it, reload the extension from `chrome://extensions`. If it
  still doesn't appear, click **Remove** and re-load the unpacked
  folder.
- **`Extension context invalidated` in the console.** This appears when
  the service worker is reloaded by Chrome between events. The content
  script port now auto-reconnects, so a refresh of the affected tab
  should clear it.
- **Element Picker fails to open.** Make sure `epicker.html` is still
  present in the extension directory. The picker is loaded over
  `fetch(chrome.runtime.getURL('epicker.html'))`.

## License

GNU GPL v3. See `LICENSE.txt`.
