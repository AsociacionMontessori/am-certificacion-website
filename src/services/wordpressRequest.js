const WORDPRESS_ORIGIN = "https://montessorimexico.org"
const WORDPRESS_POSTS_ENDPOINT = `${WORDPRESS_ORIGIN}/wp-json/wp/v2/posts`

const fetchWordPressRows = async ({
  fetchImpl = fetch,
  limit = 12,
  timeoutMs = 8000,
  signal,
} = {}) => {
  const count = Math.max(1, Math.min(Number(limit) || 12, 12))
  const url = new URL(WORDPRESS_POSTS_ENDPOINT)
  url.searchParams.set("status", "publish")
  url.searchParams.set("orderby", "date")
  url.searchParams.set("order", "desc")
  url.searchParams.set("per_page", String(count))
  url.searchParams.set("_embed", "author,wp:featuredmedia")
  const controller = new AbortController()
  const abort = () => controller.abort()
  if (signal?.aborted) abort()
  signal?.addEventListener("abort", abort, { once: true })
  const timer = setTimeout(abort, timeoutMs)

  try {
    const response = await fetchImpl(url, {
      headers: { accept: "application/json" },
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
      signal: controller.signal,
    })
    if (!response.ok) {
      throw new Error(`WordPress returned HTTP ${response.status}`)
    }
    const rows = await response.json()
    if (!Array.isArray(rows)) throw new Error("Invalid WordPress response")
    return { rows, count }
  } finally {
    signal?.removeEventListener("abort", abort)
    clearTimeout(timer)
  }
}

// Compare only immutable identifiers and revision dates. Never display raw
// fields here: changed posts must still pass through the normalizer.
const samePublishedRevisions = (rows, posts) => rows.length === posts.length &&
  rows.every((row, i) => String(row?.id) === String(posts[i].wordpressId) &&
    Date.parse(row?.modified || row?.date) === Date.parse(posts[i].modified))

module.exports = { WORDPRESS_ORIGIN, WORDPRESS_POSTS_ENDPOINT, fetchWordPressRows, samePublishedRevisions }
