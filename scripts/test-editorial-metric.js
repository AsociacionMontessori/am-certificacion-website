const assert = require("node:assert/strict")
const { editorialMetric } = require("../src/utils/editorialMetric")
const { localizePath, LANGUAGE_CODES } = require("../src/i18n/config")
for (const language of LANGUAGE_CODES) {
  const path = localizePath(language, "/diplomados/casa-de-ninos/")
  for (const action of ["view_program", "click_program_cta", "click_whatsapp"]) {
    assert.deepEqual(editorialMetric(path, action), { action, language, program: "casa" })
    assert.equal(editorialMetric(path, action, { optedOut: true }), null)
  }
  for (const action of ["purchase", "generate_lead", "untrusted"]) assert.equal(editorialMetric(path, action), null)
  for (const p of [path+"?email=example",path+"#private","/checkout/","/inscripcion/","/certificate/","/cuenta/","/unknown/"]) assert.equal(editorialMetric(p, "view_program"), null)
}
console.log("Editorial metric privacy contract passed")

const landing = localizePath(LANGUAGE_CODES[0], "/diplomados/casa-de-ninos/")
const base = editorialMetric(landing, "view_program")
const search = "?utm_campaign=guia_montessori&utm_term=test%40example.invalid&gclid=synthetic-id"
assert.deepEqual(editorialMetric(landing, "view_program", { search }), { ...base, campaign: "guia_montessori" })
for (const query of ["?utm_campaign=unknown", search + "&utm_campaign=unknown", search + "a".repeat(2048)]) {
  assert.deepEqual(editorialMetric(landing, "view_program", { search: query }), base)
}
assert.equal(editorialMetric(landing, "view_program", { search, optedOut: true }), null)
assert.equal(editorialMetric("/inscripcion/", "view_program", { search }), null)
assert.deepEqual(editorialMetric(landing, "click_whatsapp", { search }), editorialMetric(landing, "click_whatsapp"))
console.log("Editorial campaign whitelist passed")
