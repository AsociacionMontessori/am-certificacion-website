// No transport or storage: only known public program pages can produce a metric.
const { LANGUAGE_CODES, localizePath } = require("../i18n/config")
const programs = {
  nido: "nido-comunidad-infantil", casa: "casa-de-ninos", taller: "taller-i-ii",
  cosmica: "educacion-cosmica", neuro: "neuroeducacion",
}
const publicPages = new Map()
for (const language of LANGUAGE_CODES) {
  for (const [program, slug] of Object.entries(programs)) {
    publicPages.set(localizePath(language, "/diplomados/" + slug + "/"), { language, program })
  }
}
const actions = new Set(["view_program", "click_program_cta", "click_whatsapp"])
function editorialMetric(pathname, action, { optedOut = false, search = "" } = {}) {
  if (optedOut || !actions.has(action) || !publicPages.has(pathname)) return null
  const metric = { action, ...publicPages.get(pathname) }
  // Only attribute the landing view; never persist attribution or forward input.
  if (action === "view_program" && typeof search === "string" && search.startsWith("?") && search.length <= 2048) {
    const campaigns = new URLSearchParams(search).getAll("utm_campaign")
    if (campaigns.length === 1 && campaigns[0] === "guia_montessori") metric.campaign = "guia_montessori"
  }
  return metric
}
module.exports = { editorialMetric }
