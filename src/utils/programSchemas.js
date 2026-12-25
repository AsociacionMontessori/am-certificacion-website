const { PROGRAM_LANDING_ROUTES } = require("../data/programLandingRoutes")
const { parsePath, localizePath } = require("../i18n/config")

const ORIGIN = "https://certificacionmontessori.com"
const ORGANIZATION_ID = `${ORIGIN}/#organization`

const buildCourseSchema = ({
  pageUrl,
  name,
  description,
  language,
  programId,
  teaches,
  duration,
  credential,
}) => ({
  "@context": "https://schema.org",
  "@type": "Course",
  "@id": `${pageUrl}#course`,
  name,
  description,
  url: pageUrl,
  mainEntityOfPage: { "@id": pageUrl + "#webpage" },
  inLanguage: language,
  courseCode: `AMMAC-${programId.toUpperCase()}`,
  provider: {
    "@type": "EducationalOrganization",
    "@id": ORGANIZATION_ID,
    name: "Asociación Montessori de México A.C.",
    url: `${ORIGIN}/`,
  },
  ...(credential ? { educationalCredentialAwarded: credential } : {}),
  ...(Array.isArray(teaches) && teaches.length ? { teaches } : {}),
  ...(/^\d+ meses$/.test(duration) ? { timeRequired: `P${parseInt(duration, 10)}M` } : {}),
})

// The list follows the visible comparison order and links to the five detail pages.
const buildProgramListSchema = ({ pathname, t }) => {
  const { language } = parsePath(pathname)
  const url = ORIGIN + localizePath(language, "/diplomados/")
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": url + "#comparar",
    name: t("compare.heading"),
    url,
    mainEntityOfPage: { "@id": url + "#webpage" },
    numberOfItems: PROGRAM_LANDING_ROUTES.length,
    itemListElement: PROGRAM_LANDING_ROUTES.map(({ id, slug }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: t(`${id}.shortTitle`),
      url: ORIGIN + localizePath(language, `/diplomados/${slug}/`),
    })),
  }
}

module.exports = { buildCourseSchema, buildProgramListSchema, ORGANIZATION_ID }
