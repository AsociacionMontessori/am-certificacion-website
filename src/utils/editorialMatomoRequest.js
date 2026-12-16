// Build only: the collector URL and deployment are intentionally not configured.
const { editorialBrowserMetric } = require("./editorialBrowserMetric")

function editorialMatomoRequest(runtime, action, siteId) {
  if (!Number.isSafeInteger(siteId) || siteId < 1) return null
  const metric = editorialBrowserMetric(runtime, action)
  if (!metric) return null
  const url = new URL(runtime.location.pathname, "https://certificacionmontessori.com")
  if (metric.campaign) url.searchParams.set("mtm_campaign", metric.campaign)
  const body = new URLSearchParams({
    idsite: String(siteId), rec: "1", apiv: "1", url: url.href,
    action_name: metric.language + "/" + metric.program,
  })
  if (action !== "view_program") {
    body.set("e_c", "program")
    body.set("e_a", action)
    body.set("e_n", metric.program)
  }
  return { method: "POST", credentials: "omit", referrerPolicy: "no-referrer",
    redirect: "error", cache: "no-store", body }
}
module.exports = { editorialMatomoRequest }
