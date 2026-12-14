const { editorialBrowserMetric } = require("./editorialBrowserMetric")

const collector = "https://metricas.montessorimexico.org/api/send"

function umamiRequest(runtime, action, website) {
  if (typeof website !== "string" ||
      !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(website)) return null
  const metric = editorialBrowserMetric(runtime, action)
  if (!metric) return null
  const payload = {
    website, hostname: "certificacionmontessori.com",
    url: runtime.location.pathname + (metric.campaign ? "?utm_campaign=guia_montessori" : ""),
  }
  if (action !== "view_program") payload.name = metric.action
  return {
    method: "POST", credentials: "omit", referrerPolicy: "no-referrer",
    cache: "no-store", redirect: "error", keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "event", payload }),
  }
}

module.exports = { collector, umamiRequest }
