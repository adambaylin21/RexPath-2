// MV3 service worker for RexPath. Mirrors the previous background.html script order.
importScripts(
    "lib/punycode.js",
    "lib/publicsuffixlist.js",
    "lib/yamd5.js",
    "js/vapi-common.js",
    "js/vapi-background.js",
    "js/background.js",
    "js/async.js",
    "js/utils.js",
    "js/uritools.js",
    "js/assets.js",
    "js/dynamic-net-filtering.js",
    "js/static-net-filtering.js",
    "js/url-net-filtering.js",
    "js/cosmetic-filtering.js",
    "js/hnswitches.js",
    "js/ublock.js",
    "js/messaging.js",
    "js/profiler.js",
    "js/storage.js",
    "js/pagestore.js",
    "js/tab.js",
    "js/contextmenu.js",
    "js/reverselookup.js",
    "js/start.js"
);

// Ensure the right-click "RexPath" entry is present as soon as the service
// worker is alive. In MV3 the worker can be unloaded between events, so we
// re-register the menu on install/startup and whenever it is requested.
function ensureContextMenu() {
    try {
        if (typeof µBlock !== "undefined" && µBlock.contextMenu) {
            µBlock.contextMenu.toggle(true);
        }
    } catch (e) {
        // µBlock not initialised yet (e.g. on the very first install before
        // user settings are loaded). Try again on the next event.
    }
}

self.addEventListener("install", ensureContextMenu);
chrome.runtime.onInstalled.addListener(ensureContextMenu);
chrome.runtime.onStartup.addListener(ensureContextMenu);
