const { editorialMatomoRequest } = require("./editorialMatomoRequest")
const umami = require("./editorialUmami")
const { CONSENT_CHANGE_EVENT } = require("./analyticsConsent")

// Fixed destination. Never use a visitor-controlled URL or an authenticated fetch.
const collector = "https://montessorimexico.org/metricas-editoriales/matomo-6.0.0/matomo/matomo.php"

function createEditorialVisits(runtime, enabled, website) {
  if (!runtime || (enabled === true) === Boolean(website)) return () => {}
  const send = options => {
    try {
      runtime.fetch(website ? umami.collector : collector, options).catch(() => {})
    } catch (_) { /* fetch unavailable */ }
  }
  if (website) runtime.addEventListener("click", event => {
    const link = event.target?.closest?.("a[href]")
    if (!event.isTrusted || !link || link.protocol !== "https:" ||
        !["wa.me", "api.whatsapp.com"].includes(link.hostname)) return
    const options = umami.umamiRequest(runtime, "click_whatsapp", website)
    if (options) send(options)
  }, true)
  let path = null
  let attempted = false
  const visit = () => {
    if (path !== runtime.location.pathname || attempted) return
    const options = website ? umami.umamiRequest(runtime, "view_program", website) : editorialMatomoRequest(runtime, "view_program", 1)
    if (!options) return
    attempted = true
    // Never retry an uncertain POST. Analytics must not interrupt navigation.
    send(options)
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
