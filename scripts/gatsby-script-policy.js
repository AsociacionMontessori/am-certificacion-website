const { createHash } = require("node:crypto")
const { load } = require("cheerio")
const { firstVisitScript } = require("./first-visit")

// These are the two static inline loaders shipped by the pinned image plugin.
// Review them on upgrade rather than automatically blessing arbitrary HTML.
const imageLoaders = new Set([
  "v1oYH69RcooFs6F5XhMTzHiWlftYwnuQHDxIz0suNeo=",
  "yZFBBEAhVR7+Ftx72ma6BMxZ0sAlz7DrJpEQjM6yvdk=",
])

const knownGatsbyData = source => {
  if (/^\/\*<!\[CDATA\[\*\/window\.pagePath="\/[a-zA-Z0-9/._-]*";\/\*\]\]>\*\/$/.test(source)) return true
  if (/^window\.___webpackCompilationHash="[a-f0-9]+";$/.test(source)) return true
  const mapping = source.trim().match(/^window\.___chunkMapping=(.+);$/)
  if (!mapping) return false
  const payload = JSON.parse(mapping[1])
  return typeof payload === "string" && typeof JSON.parse(payload) === "object"
}

function addScriptPolicy(html, file) {
  // Gatsby can update a webpack hash inside a previously generated HTML
  // file. Discard only our previous build output and compute a fresh policy.
  const clean = html
    .replace(/<meta http-equiv="Content-Security-Policy" content="script-src [^"]*">/g, "")
    .replace(/<script id="cm-initial-language">[^]*?<\/script>/g, "")
  const $ = load(clean)
  const hashes = new Set()
  const hash = text => createHash("sha256").update(text).digest("base64")
  let initial = ""
  $("script:not([src])").each((_, tag) => {
    const type = $(tag).attr("type")
    if (type === "application/ld+json") return
    const content = $(tag).text()
    const digest = hash(content)
    if (!(type === "module" && imageLoaders.has(digest)) && !knownGatsbyData(content)) {
      throw new Error(`Unexpected Gatsby script in ${file}; review before release`)
    }
    hashes.add(`'sha256-${digest}'`)
    const path = content.match(/window\.pagePath="(\/[a-zA-Z0-9/._-]*)";/)
    if (path) initial = firstVisitScript(path[1])
  })
  if (initial) hashes.add(`'sha256-${hash(initial)}'`)
  const early = initial ? `<script id="cm-initial-language">${initial}</script>` : ""
  const policy = ["script-src", "'self'", "https://www.googletagmanager.com", ...hashes].join(" ")
  const tag = `<meta http-equiv="Content-Security-Policy" content="${policy}">`
  // Preserve generated HTML byte-for-byte, especially the hashed scripts.
  return clean.replace(/(<head\b[^>]*>)(\s*<meta charset="[^"]+"[^>]*>)?/i, match => match + tag + early)
}

module.exports = { addScriptPolicy }
