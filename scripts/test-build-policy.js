const test = require("node:test")
const assert = require("node:assert/strict")
const vm = require("node:vm")
const { load } = require("cheerio")
const { createHash } = require("node:crypto")
const { addScriptPolicy } = require("./gatsby-script-policy")
const { firstVisitScript } = require("./first-visit")

function destination(path, languages, { choice, query = "", ua = "", blocked } = {}) {
  let result
  const window = {
    location: { search: query, hash: "#prices", replace: url => { result = url } },
    navigator: { languages, userAgent: ua },
    localStorage: { getItem: () => {
      if (blocked) throw new Error("Blocked")
      return choice
    } },
  }
  vm.runInNewContext(firstVisitScript(path), { window, URLSearchParams })
  return result
}

test("first visit: language, stored preferences and safe canonical paths", () => {
  assert.equal(destination("/", ["fr"]), "/en/#prices")
  assert.equal(destination("/", ["es-MX", "en"]), undefined)
  assert.equal(destination("/diplomados/", ["pt-PT"], { query: "?programa=neuro" }),
    "/pt-br/diplomados/?programa=neuro#prices")
  assert.equal(destination("/contact/", ["en"], { blocked: true }), "/en/contact/#prices")
  assert.equal(destination("/", ["en"], { choice: "es" }), undefined)
  assert.equal(destination("/", ["en"], { ua: "Googlebot" }), undefined)
  for (const path of ["/en/", "/pt-br/", "/404/", "/inscripcion/pagar/", "/checkout/success/"]) {
    assert.equal(firstVisitScript(path), "")
  }
  assert.equal(destination("/", ["en"], { query: "?orden=ejemplo" }), undefined)
})

test("build policy refreshes every script digest, including after incremental builds", () => {
  const html = `<html><head><meta charset="utf-8"></head><body><script>/*<![CDATA[*/window.pagePath="/";/*]]>*/</script><script>window.___webpackCompilationHash="abc";</script></body></html>`
  const initial = addScriptPolicy(html, "index.html")
  assert.equal(initial, addScriptPolicy(initial, "index.html"))
  const next = addScriptPolicy(initial.replace('"abc"', '"def"'), "index.html")
  const $ = load(next)
  const policy = $('meta[http-equiv="Content-Security-Policy"]')
  assert.equal(policy.length, 1)
  assert.equal($("#cm-initial-language").length, 1)
  $("script").each((_, node) => {
    const hash = createHash("sha256").update($(node).text()).digest("base64")
    assert.ok(policy.attr("content").includes(`'sha256-${hash}'`))
  })
  assert.throws(() => addScriptPolicy("<html><head></head><body><script>unknown()</script></body></html>", "test.html"),
    /Unexpected Gatsby script/)
})
