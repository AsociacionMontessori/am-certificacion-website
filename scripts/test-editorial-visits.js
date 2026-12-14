const assert = require("node:assert/strict")
const { createEditorialVisits } = require("../src/utils/editorialVisits")
const hits = []
let choice = null
const runtime = Object.assign(new EventTarget(), {
  location: new URL("https://certificacionmontessori.com/diplomados/casa-de-ninos/?email=synthetic"),
  navigator: {},
  localStorage: { getItem: () => choice },
  fetch: (url, options) => { hits.push({url, options}); return Promise.reject(new Error("offline")) },
})
const consent = value => {
  choice = value
  runtime.dispatchEvent(new Event("ammac:analytics-consent-change"))
}
choice = "granted"
createEditorialVisits(runtime, false)()
assert.equal(hits.length, 0)
choice = null
const route = createEditorialVisits(runtime, true)
route()
consent("denied")
assert.equal(hits.length, 0)
consent("granted")
route()
consent("granted")
assert.equal(hits.length, 1)
const {url, options} = hits[0]
assert.equal(url, "https://montessorimexico.org/metricas-editoriales/matomo-6.0.0/matomo/matomo.php")
assert.equal(options.credentials, "omit")
assert.equal(options.body.get("idsite"), "1")
assert(!options.body.toString().includes("synthetic"))
consent("denied")
runtime.location.pathname = "/diplomados/taller-i-ii/"
route()
assert.equal(hits.length, 1)
runtime.location.pathname = "/inscripcion/"
route()
consent("granted")
assert.equal(hits.length, 1)
runtime.location.pathname = "/diplomados/taller-i-ii/"
route()
assert.equal(hits.length, 2)
console.log("Opt-in, revocation, deduplication, filtering and offline handling passed")
