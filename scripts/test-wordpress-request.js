const test = require("node:test")
const assert = require("node:assert/strict")
const { fetchWordPressRows, samePublishedRevisions } = require("../src/services/wordpressRequest")
const { fetchRecentWordPressPosts } = require("../src/services/wordpressPosts")
const sample = require("./fixtures/wordpress-posts.json")

test("unchanged article revisions can reuse the already sanitized page content", () => {
  const raw = [{ id: 7, modified: "2026-11-05T00:00:00Z" }]
  const initial = [{ wordpressId: "7", modified: "2026-11-05T00:00:00.000Z" }]
  assert.equal(samePublishedRevisions(raw, initial), true)
  assert.equal(samePublishedRevisions([{ ...raw[0], id: 8 }], initial), false)
  assert.equal(samePublishedRevisions([{ ...raw[0], modified: "2026-11-06" }], initial), false)
  assert.equal(samePublishedRevisions([], initial), false)
})

test("a published feed is limited, anonymous and still normalized", async () => {
  const posts = await fetchRecentWordPressPosts({
    limit: 99,
    fetchImpl: async (url, options) => {
      assert.equal(url.searchParams.get("per_page"), "12")
      assert.equal(options.credentials, "omit")
      assert.equal(options.redirect, "error")
      assert.equal(options.referrerPolicy, "no-referrer")
      return Response.json(sample)
    },
  })
  assert.ok(posts.length)
  for (const post of posts) {
    assert.equal(new URL(post.url).origin, "https://montessorimexico.org")
    assert.equal(typeof post.title, "string")
  }
})

test("malformed responses and timeouts leave prebuilt articles available", async () => {
  await assert.rejects(fetchWordPressRows({ fetchImpl: async () => Response.json({}) }), /Invalid WordPress/)
  await assert.rejects(fetchWordPressRows({ timeoutMs: 5, fetchImpl: (_, { signal }) =>
    new Promise((resolve, reject) => signal.addEventListener("abort", () => reject(new Error("Timeout")))),
  }), /Timeout/)
})
