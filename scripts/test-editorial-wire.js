// No external traffic: every browser request is fulfilled or aborted locally.
const assert = require("node:assert/strict")
const { chromium } = require("@playwright/test")
const { editorialMatomoRequest } = require("../src/utils/editorialMatomoRequest")
const origin = "https://certificacionmontessori.com"
const path = "/diplomados/casa-de-ninos/"
const collector = "https://collector.invalid/matomo.php"

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined })
  try {
    const c = await browser.newContext({ serviceWorkers: "block" })
    const page = await c.newPage()
    const hits = []
    await c.addCookies([{ name: "fixture", value: "synthetic", url: collector, secure: true, sameSite: "None" }])
    await c.route("**/*", async route => {
      const req = route.request()
      if (req.url() === origin + path) return route.fulfill({ contentType: "text/html", body: "<title>Fixture</title>" })
      if (req.url() !== collector) return route.abort()
      hits.push({ method: req.method(), headers: await req.allHeaders(), body: req.postData() })
      return route.fulfill({ status: 204, headers: { "Access-Control-Allow-Origin": origin } })
    })
    await page.goto(origin + path)
    for (const [choice, navigator, pathname, expected] of [
      ["denied", {}, path, 0], [null, {}, path, 0],
      ["granted", { globalPrivacyControl: true }, path, 0],
      ["granted", { doNotTrack: "1" }, path, 0],
      ["granted", {}, "/inscripcion/", 0], ["granted", {}, path, 1],
    ]) {
      const runtime = { location: { origin, pathname, search: "?utm_campaign=guia_montessori&email=synthetic" },
        navigator, localStorage: { getItem: () => choice } }
      const req = editorialMatomoRequest(runtime, "view_program", 1)
      const before = hits.length
      assert.equal(Boolean(req), Boolean(expected))
      if (req) {
        const status = await page.evaluate(async ({ options, collector }) =>
          (await fetch(collector, { ...options, body: new URLSearchParams(options.body) })).status,
          { options: { ...req, body: req.body.toString() }, collector })
        assert.equal(status, 204)
      }
      assert.equal(hits.length - before, expected)
    }
    const [hit] = hits
    assert.equal(hit.method, "POST")
    assert.equal(hit.headers.cookie, undefined)
    assert.equal(hit.headers.referer, undefined)
    assert.equal(new URLSearchParams(hit.body).get("url"), origin + path + "?mtm_campaign=guia_montessori")
    assert.ok(!hit.body.includes("synthetic"))
    console.log("Six privacy cases passed; one intercepted POST, no external network.")
  } finally { await browser.close() }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
