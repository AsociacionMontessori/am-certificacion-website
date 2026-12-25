// Keep the complete, published schools.json file intact. The browser view
// only needs the fields rendered on cards or used in search and filtering.
function schoolWebsite(value) {
  if (typeof value !== "string" || !/^https?:\/\//i.test(value.trim())) return ""
  try {
    const url = new URL(value)
    return url.username || url.password ? "" : url.href
  } catch {
    return ""
  }
}

function directoryView(input) {
  if (!Array.isArray(input.schools) || !input.schools.length) throw new Error("Invalid school directory")
  return { schools: input.schools.map(s => ({
    name: s.name, address: s.address, city: s.city, state: s.state,
    country: s.country, phone: s.phone, website: schoolWebsite(s.website),
    ammacCertified: Boolean(s.ammacCertified),
  })) }
}

module.exports = { schoolWebsite, directoryView }
