const assert = require("node:assert/strict")
const test = require("node:test")
const data = require("../static/schools.json")
const { directoryView, schoolWebsite } = require("../src/utils/directoryView")

test("preserve school order, search fields, contact information and accreditation", () => {
  const view = directoryView(data)
  assert.equal(view.schools.length, data.schools.length)
  view.schools.forEach((entry, index) => {
    const original = data.schools[index]
    for (const key of ["name", "address", "city", "state", "country", "phone", "ammacCertified"]) {
      assert.equal(entry[key], original[key])
    }
    assert.equal(entry.website, schoolWebsite(original.website))
    assert.ok(!("source" in entry || "lat" in entry || "lng" in entry || "placeId" in entry))
  })
  assert.ok(JSON.stringify(view).length < JSON.stringify(data).length)
})

test("only absolute HTTP or HTTPS directory links are clickable", () => {
  assert.equal(schoolWebsite("https://ejemplo.invalid"), "https://ejemplo.invalid/")
  assert.equal(schoolWebsite("http://ejemplo.invalid/contacto"), "http://ejemplo.invalid/contacto")
  for (const invalid of ["no disponible", null, "", "/sin-enlace", "mailto:prueba@example.invalid"]) {
    assert.equal(schoolWebsite(invalid), "")
  }
})
