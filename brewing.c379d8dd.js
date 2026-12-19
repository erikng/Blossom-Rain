// The Swift app validates every setting.
const recipeKey = "blossom-rain.recipe.v1";
const settingsKey = "blossom-rain.settings.v1";

// Read the two parts of an older saved setup until each is explicitly replaced.
// A first settings save must not select a default recipe, or vice versa.
function defaults() {
  const legacy = (localStorage.getItem("blossom-rain.setup.v1") || "").split("&");
  const recipe = localStorage.getItem(recipeKey) ??
    legacy.filter(part => /^(recipe|unit|calcium|magnesium|potassium|sodium)=/.test(part)).join("&");
  const settings = localStorage.getItem(settingsKey) ??
    legacy.filter(part => /^(tips|step|input)=/.test(part)).join("&");
  return [recipe, settings].filter(Boolean).join("&");
}

function save(key, value) {
  localStorage.setItem(key, value);
  history.replaceState(history.state, "", "/");
}
const services = globalThis.SwiftUIWebServices ??= {
  queue: [], define(name, factory) { this.queue.push([name, factory]); }
};
services.define("brewing", () => ({
  defaults,
  launch() {
    const fragment = location.hash === "#blossom-rain" || location.hash === "#main-content" ? "" : location.hash.slice(1);
    return fragment || location.search.slice(1);
  },
  saveRecipe(value) { save(recipeKey, value); },
  saveSettings(value) { save(settingsKey, value); },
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
  // Give new installs the matching worker even when a CDN caches /sw.js.
  // Keep the same scope so browsers can update an existing installation.
  navigator.serviceWorker.register("/sw.js?v=d64ac6762a4af556", { scope: "/" })
    .catch(error => console.warn("Offline setup failed", error));
}
