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
