// Exercise the actual listener bundle without reaching any external service.
const assert = require("node:assert/strict")
const fs = require("node:fs/promises")
const os = require("node:os")
const path = require("node:path")
const webpack = require("webpack")
const { chromium } = require("@playwright/test")
const { collector } = require("../src/utils/editorialUmami")
const origin = "https://certificacionmontessori.com"
const program = "/diplomados/casa-de-ninos/"
const website = "00000000-0000-4000-8000-000000000001"

async function test() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "umami-test-"))
  let browser
  try {
    await new Promise((resolve, reject) => webpack({
      mode: "development", devtool: false,
      entry: require.resolve("../src/utils/editorialVisits"),
      output: { path: dir, filename: "pilot.js", library: "pilot" },
    }, (err, stats) => {
      if (err) return reject(err)
      if (stats.hasErrors()) return reject(new Error(stats.toString("errors-only")))
      resolve()
    }))
    browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined })
    const page = await browser.newPage({ serviceWorkers: "block" })
    const hits = []
    const landing = origin + program + "?utm_campaign=guia_montessori&email=synthetic"
    await page.route("**/*", async route => {
      const r = route.request()
      if (r.url() === landing) return route.fulfill({ contentType: "text/html",
        body: '<a href="https://api.whatsapp.com/send?text=synthetic" onclick="return false">Info</a>' })
      if (r.url() !== collector) return route.abort()
      if (r.method() === "POST") hits.push(r)
      return route.fulfill({ status: 204, headers: {
        "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "content-type",
      } })
    })
    await page.goto(landing)
    await page.addScriptTag({ path: path.join(dir, "pilot.js") })
    await page.evaluate(id => {
      window.pending = []
      const send = window.fetch.bind(window)
      window.fetch = (...args) => {
        const request = send(...args)
        window.pending.push(request.then(r => r.status))
        return request
      }
      window.visit = window.pilot.createEditorialVisits(window, false, id)
      window.choice = value => {
        localStorage.setItem("ammac-analytics-consent-v2", value)
        dispatchEvent(new Event("ammac:analytics-consent-change"))
      }
      window.visit()
    }, website)
    await page.click("a")
    assert.equal(await page.evaluate(() => window.pending.length), 0)
    await page.evaluate(() => { window.choice("granted"); window.visit() })
    await page.click("a")
    await page.evaluate(() => window.choice("denied"))
    await page.click("a")
    assert.deepEqual(await page.evaluate(() => Promise.all(window.pending)), [204, 204])
    const common = { website, hostname: new URL(origin).hostname }
    assert.deepEqual(hits.map(r => r.postDataJSON()), [
      { type: "event", payload: { ...common, url: program + "?utm_campaign=guia_montessori" } },
      { type: "event", payload: { ...common, url: program, name: "click_whatsapp" } },
    ])
    for (const r of hits) {
      assert.equal(await r.headerValue("referer"), null)
      assert.equal(await r.headerValue("cookie"), null)
    }
    console.log("Chrome: only one consented view and one WhatsApp click, both intercepted")
  } finally {
    await browser?.close()
    await fs.rm(dir, { recursive: true })
  }
}
test().catch(error => { console.error(error); process.exitCode = 1 })
