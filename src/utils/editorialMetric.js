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
function editorialMetric(pathname, action, { optedOut = false } = {}) {
  if (optedOut || !actions.has(action) || !publicPages.has(pathname)) return null
  return { action, ...publicPages.get(pathname) }
}
module.exports = { editorialMetric }
