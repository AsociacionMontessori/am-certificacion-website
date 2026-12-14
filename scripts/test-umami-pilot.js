// Offline fixture: never selects a real collector. Pipe to a disposable test instance only.
const assert = require("node:assert/strict")
const { editorialBrowserMetric } = require("../src/utils/editorialBrowserMetric")
const origin = "https://certificacionmontessori.com"
const path = "/diplomados/casa-de-ninos/"
function sample(action, consent, navigator = {}, pathname = path) {
  const runtime = {
    location: { origin, pathname, search: "?utm_campaign=guia_montessori&email=synthetic" },
    navigator, localStorage: { getItem: () => consent },
  }
  const m = editorialBrowserMetric(runtime, action)
  if (!m) return null
  const payload = {
    website: "00000000-0000-4000-8000-000000000001",
    hostname: new URL(origin).hostname,
    url: pathname + (m.campaign ? "?utm_campaign=guia_montessori" : ""),
  }
  if (action !== "view_program") payload.name = m.action
  return { type: "event", payload }
}
for (const args of [["denied"], [null], ["granted", { globalPrivacyControl: true }],
  ["granted", { doNotTrack: "1" }], ["granted", {}, "/inscripcion/"]]) {
  assert.equal(sample("view_program", ...args), null)
}
const view = sample("view_program", "granted")
const click = sample("click_whatsapp", "granted")
assert.equal(view.payload.url, path + "?utm_campaign=guia_montessori")
assert.equal(click.payload.url, path)
assert.equal(click.payload.name, "click_whatsapp")
const events = [view, click, { type: "event", payload: {
  website: "00000000-0000-4000-8000-000000000002", hostname: "control.invalid", url: "/control/",
} }]
assert(!JSON.stringify(events).includes("synthetic"))
if (process.argv.includes("--fixtures")) console.log(JSON.stringify(events))
else console.log("Umami pilot: five exclusions, clean view and click passed")
