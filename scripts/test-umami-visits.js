const assert = require("node:assert/strict")
const { createEditorialVisits } = require("../src/utils/editorialVisits")
const id = "00000000-0000-4000-8000-000000000001"
const hits = []
let consent = "granted"
const listeners = {}
const runtime = {
  location: new URL("https://certificacionmontessori.com/diplomados/taller-i-ii/?email=synthetic&utm_campaign=guia_montessori"),
  navigator: {}, localStorage: { getItem: () => consent },
  addEventListener: (name, fn) => { listeners[name] = fn },
  fetch: async (url, options) => {
    hits.push({url, options})
  },
}
createEditorialVisits(runtime, true, id)()
assert.deepEqual(listeners, {})
const route = createEditorialVisits(runtime, false, id)
consent = "denied"
route()
assert.equal(hits.length, 0)
consent = "granted"
listeners["ammac:analytics-consent-change"]()
route()
const click = () => listeners.click({ isTrusted: true, target: {
  closest: () => new URL("https://wa.me/123?text=synthetic"),
} })
click()
consent = "denied"
click()
consent = "granted"
runtime.navigator.globalPrivacyControl = true
click()
runtime.navigator.globalPrivacyControl = false
runtime.location.pathname = "/inscripcion/"
route()
click()
assert.equal(hits.length, 2)
for (const {url, options} of hits) {
  assert.equal(url, "https://metricas.montessorimexico.org/api/send")
  assert.equal(options.credentials, "omit")
  assert.equal(options.referrerPolicy, "no-referrer")
  assert(!options.body.includes("synthetic"))
}
assert.equal(JSON.parse(hits[0].options.body).payload.url, "/diplomados/taller-i-ii/?utm_campaign=guia_montessori")
assert.equal(JSON.parse(hits[1].options.body).payload.name, "click_whatsapp")
console.log("Umami routes and click filters passed")
