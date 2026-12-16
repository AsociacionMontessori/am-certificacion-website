// Pilot entry point while the existing consent notice is in use. No transport.
const { getAnalyticsConsent } = require("./analyticsConsent")
const { editorialMetric } = require("./editorialMetric")

function editorialBrowserMetric(runtime, action) {
  try {
    if (!runtime || !runtime.navigator || !runtime.location) return null
    if (runtime.location.origin !== "https://certificacionmontessori.com") return null
    if (runtime.navigator.globalPrivacyControl === true ||
        [runtime.navigator.doNotTrack, runtime.doNotTrack].some(v => v === "1" || v === "yes")) return null
    if (getAnalyticsConsent(runtime) !== "granted") return null
    return editorialMetric(runtime.location.pathname, action, { search: runtime.location.search })
  } catch {
    return null
  }
}

module.exports = { editorialBrowserMetric }
