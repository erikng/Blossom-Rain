// Preserve bookmarks to the original support page and keep saved setups on
// the secure origin, even when an old link starts with http.
if (location.hash === "#getting-support") {
  location.replace("https://blossom-rain.skyedesign.io/support/#getting-support");
} else if (location.protocol === "http:" && location.hostname === "blossom-rain.skyedesign.io") {
  const secure = new URL(location.href);
  secure.protocol = "https:";
  location.replace(secure.href);
}

// The Swift app validates every setting.
const setupKey = "blossom-rain.setup.v1";
const services = globalThis.SwiftUIWebServices ??= {
  queue: [], define(name, factory) { this.queue.push([name, factory]); }
};
services.define("brewing", () => ({
  launch() {
    const fragment = location.hash === "#blossom-rain" || location.hash === "#main-content" ? "" : location.hash.slice(1);
    const source = fragment || location.search.slice(1);
    if (source) return source;
    return localStorage.getItem(setupKey) || "";
  },
  save(setup) {
    localStorage.setItem(setupKey, setup);
    history.replaceState(history.state, "", "/");
  },
  async copy(setup) {
    const url = new URL("/", location.origin);
    url.hash = setup;
    try {
      await navigator.clipboard.writeText(url.href);
      return "Link copied";
    } catch {
      window.prompt("Copy this setup link", url.href);
      return "";
    }
  }
}));

// A bookmark opened in the current tab can change only the fragment.
window.addEventListener("hashchange", () => location.reload());

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(error => console.warn("Offline setup failed", error));
}
