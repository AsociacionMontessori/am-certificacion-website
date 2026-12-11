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
