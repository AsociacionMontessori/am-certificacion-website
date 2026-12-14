const { editorialMatomoRequest } = require("./editorialMatomoRequest")
const { CONSENT_CHANGE_EVENT } = require("./analyticsConsent")

// Fixed destination. Never use a visitor-controlled URL or an authenticated fetch.
const collector = "https://montessorimexico.org/metricas-editoriales/matomo-6.0.0/matomo/matomo.php"

function createEditorialVisits(runtime, enabled) {
  if (enabled !== true || !runtime) return () => {}
  let path = null
  let attempted = false
  const visit = () => {
    if (path !== runtime.location.pathname || attempted) return
    const options = editorialMatomoRequest(runtime, "view_program", 1)
    if (!options) return
    attempted = true
    // Never retry an uncertain POST. Analytics must not interrupt navigation.
    try {
      runtime.fetch(collector, options).catch(() => {})
    } catch (_) { /* fetch unavailable */ }
  }
  runtime.addEventListener(CONSENT_CHANGE_EVENT, visit)
  return () => {
    if (path !== runtime.location.pathname) {
      path = runtime.location.pathname
      attempted = false
    }
    visit()
  }
}
module.exports = { createEditorialVisits }
