const {
  STORAGE_KEY_LANGUAGE, FALLBACK_LANGUAGE, LANGUAGE_CODES,
  detectLanguage, localizePath, isLocalizedPath,
} = require("../src/i18n/config")

// Runs before hydration. This function must be self-contained: only pass
// compile-time configuration, never a URL, page content or user text as code.
function firstVisit(storageKey, targets, selectLanguage, fallback) {
  const { navigator, location } = window
  if (/bot|crawl|spider|slurp|bingpreview|yandex|baidu|duckduck|facebookexternalhit/i.test(navigator.userAgent || "")) return
  if (new URLSearchParams(location.search).has("orden")) return
  try {
    if (window.localStorage.getItem(storageKey)) return
  } catch {
    // The language selector still works when storage is not available.
  }
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language]
  const path = targets[selectLanguage(languages, fallback)]
  if (path) location.replace(path + location.search + location.hash)
}

function firstVisitScript(path) {
  // Only canonical Spanish entry points negotiate language. Explicit localized
  // links and payment/registration URLs must never be rewritten.
  if (!path || !isLocalizedPath(path) || /^\/(checkout|inscripcion)\//.test(path)) return ""
  const targets = Object.fromEntries(LANGUAGE_CODES.filter(code => code !== "es")
    .map(code => [code, localizePath(code, path)]))
  const literal = value => JSON.stringify(value).replace(/</g, "\\u003c")
  return `(${firstVisit})(${literal(STORAGE_KEY_LANGUAGE)},${literal(targets)},${detectLanguage},${literal(FALLBACK_LANGUAGE)})`
}

module.exports = { firstVisitScript }
