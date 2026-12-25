// Both enrollment and the portal use V4 signed URLs issued by our
// Cloud Functions. A URL returned in JSON is not itself authorization to
// send a file to a different bucket or follow redirects with its contents.
const projectBuckets = new Set([
  "certificacionmontessori.appspot.com",
  "certificacionmontessori.firebasestorage.app",
])

function httpsTarget(value) {
  if (typeof value !== "string") return null
  try {
    const url = new URL(value)
    if (url.protocol === "https:" && !url.username && !url.password && !url.port) return url
  } catch {
    // Invalid or incomplete URL: do not fall back to a relative path.
  }
  return null
}

export function documentUrl(value) {
  const url = httpsTarget(value)
  if (url) {
    const suffix = ".storage.googleapis.com"
    const [, bucket, folder] = url.pathname.split("/")
    if (url.hostname === "storage.googleapis.com" && projectBuckets.has(bucket) &&
        folder === "expediente") return url.href
    if (url.hostname.endsWith(suffix) && projectBuckets.has(url.hostname.slice(0, -suffix.length)) &&
        bucket === "expediente") return url.href
  }
  throw new Error("No se pudo confirmar el destino del documento. Actualiza el expediente.")
}

export function receiptUrl(value) {
  const url = httpsTarget(value)
  if (url?.hostname !== "firebasestorage.googleapis.com") return null
  const match = url.pathname.match(/^\/v0\/b\/([^/]+)\/o\/comprobantes(?:%2F|\/)/i)
  return match && projectBuckets.has(match[1]) ? url.href : null
}

export const privateRequest = {
  cache: "no-store",
  credentials: "omit",
  redirect: "error",
  referrerPolicy: "no-referrer",
}
