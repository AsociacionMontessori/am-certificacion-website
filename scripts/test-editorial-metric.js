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

const { editorialBrowserMetric } = require("../src/utils/editorialBrowserMetric")
const { CONSENT_KEY } = require("../src/utils/analyticsConsent")
let choice = "granted"
const runtime = {
  location: { origin: "https://certificacionmontessori.com", pathname: landing, search },
  navigator: {},
  localStorage: { getItem: k => k === CONSENT_KEY ? choice : null },
}
assert.deepEqual(editorialBrowserMetric(runtime, "view_program"), { ...base, campaign: "guia_montessori" })
for (const denied of ["denied", null]) {
  choice = denied
  assert.equal(editorialBrowserMetric({ ...runtime }, "view_program"), null)
}
choice = "granted"
for (const navigator of [{ globalPrivacyControl: true }, { doNotTrack: "1" }]) {
  assert.equal(editorialBrowserMetric({ ...runtime, navigator }, "view_program"), null)
}
assert.equal(editorialBrowserMetric({ ...runtime, location: { ...runtime.location, origin: "https://appmontessori.com" } }, "view_program"), null)
assert.equal(editorialBrowserMetric({ ...runtime, get localStorage() { throw Error() } }, "view_program"), null)
console.log("Browser editorial privacy gate passed")

const { editorialMatomoRequest } = require("../src/utils/editorialMatomoRequest")
const req = editorialMatomoRequest(runtime, "view_program", 1)
assert.equal(req.credentials, "omit")
assert.equal(req.referrerPolicy, "no-referrer")
assert.equal(req.redirect, "error")
assert.deepEqual([...req.body.keys()].sort(), ["action_name","apiv","idsite","rec","url"])
assert.equal(req.body.get("url"), runtime.location.origin + landing + "?mtm_campaign=guia_montessori")
const event = editorialMatomoRequest(runtime, "click_whatsapp", 1)
assert.equal(event.body.get("e_a"), "click_whatsapp")
assert.equal(event.body.get("url"), runtime.location.origin + landing)
for (const site of [undefined,0,-1,"1"]) assert.equal(editorialMatomoRequest(runtime, "view_program", site), null)
choice = "denied"
assert.equal(editorialMatomoRequest(runtime, "view_program", 1), null)
console.log("Matomo request minimization passed (no network)")
