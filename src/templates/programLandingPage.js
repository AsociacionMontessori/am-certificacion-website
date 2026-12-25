import BuenFinOffers from "../components/promotions/BuenFinOffers"
import * as React from "react"
import { Link } from "gatsby"
import { CheckIcon } from "@heroicons/react/24/outline"
import { useTranslation } from "react-i18next"
import Layout from "../components/layout"
import Seo from "../components/seo"
import ProfessorsSection from "../components/professorsSection"
import ProgramDirectory from "../components/programs/ProgramDirectory"
import ProgramOfferPanel from "../components/programs/ProgramOfferPanel"
import { getT, useLocalization } from "../i18n"
import { LANGUAGES } from "../i18n/config"
import {
  getProgramaById,
  getTotalPagoCheckout,
  INSCRIPCION_PRECIO,
  programaTienePromoInscripcionIncluida,
} from "../data/programasOferta"
import AdmissionLink from "../components/programs/AdmissionLink"
import { buildCourseSchema } from "../utils/programSchemas"

const { trackEvent } = require("../utils/analytics")
const { CONSENT_CHANGE_EVENT } = require("../utils/analyticsConsent")

const MATERIALS = {
  casa: "torre-rosa",
  taller: "linea-de-la-vida",
  cosmica: "reloj-de-eras",
}

const ProgramLandingPage = ({ pageContext }) => {
  const programId = pageContext.programId
  const program = getProgramaById(programId)

  if (!program) {
    throw new Error(`Unknown program landing page: ${programId}`)
  }

  const { t } = useTranslation(["programs", "diplomados"])
  const { language, localizedPath } = useLocalization()
  const trackedViewRef = React.useRef("")
  const duration = t(`diplomados:programas.${programId}.duration`, {
    defaultValue: program.duration,
  })
  const material = MATERIALS[programId]
  const isGuide = program.tipo === "guia"
  const included = programaTienePromoInscripcionIncluida(program.checkoutLabel)
  const billing = included ? "included" : isGuide ? "monthly" : "course"

  React.useEffect(() => {
    const path = window.location.pathname
    const trackingKey = `${language}:${programId}:${path}`
    const recordView = () => {
      if (trackedViewRef.current === trackingKey || window.location.pathname !== path) return
      const sent = trackEvent("view_program", {
        language,
        program_id: programId,
        landing_path: path,
        cta_position: "program_page",
      })
      if (sent) trackedViewRef.current = trackingKey
    }
    recordView()
    window.addEventListener(CONSENT_CHANGE_EVENT, recordView)
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, recordView)
  }, [language, programId])

  const focus = t(`${programId}.focus`, { returnObjects: true })

  return (
    <Layout>
      <article data-program-id={programId}>
        <header
          className="ammac-admission-cover relative isolate overflow-hidden bg-gray text-white"
          style={{
            "--ammac-photo": "url('/backgrounds/diplomados.webp')",
            backgroundPosition: "center 38%",
            backgroundSize: "cover",
          }}
        >
          <div
            className="absolute inset-0 -z-10 md:bg-gray/85"
            aria-hidden="true"
          />
          <div className="mx-auto grid max-w-6xl gap-9 px-5 pb-14 pt-4 sm:px-6 sm:pb-16 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-12">
            <div className="min-w-0 pt-2">
              <Link
                to={localizedPath("/diplomados/#comparar")}
                className="text-sm font-semibold text-white underline decoration-yellow decoration-2 underline-offset-4"
              >
                {t("common.back")}
              </Link>
              <p className="mt-8 text-sm font-bold uppercase text-yellow">
                {t(`${programId}.stage`)}
              </p>
              <h1 className="mt-3 max-w-3xl break-words font-sans text-[clamp(1.875rem,9vw,2.25rem)] font-bold leading-tight sm:text-5xl lg:text-6xl">
                {t(`${programId}.title`)}
              </h1>
              <p className="mt-6 max-w-3xl text-lg leading-relaxed text-white/90 sm:text-xl">
                {t(`${programId}.intro`)}
              </p>
            </div>
            <ProgramOfferPanel program={program} programId={programId} />
          </div>
        </header>

        <BuenFinOffers programId={programId} />

        <section className="bg-white py-12 sm:py-16">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-6 lg:grid-cols-2 lg:gap-x-16">
            <div>
              <p className="text-sm font-bold uppercase text-red">AMMAC</p>
              <h2 className="mt-2 text-2xl font-bold text-gray sm:text-3xl">
                {t("common.audienceTitle")}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-gray/85 sm:text-lg">
                {t(`${programId}.audience`)}
              </p>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray sm:text-3xl">
                {t("common.focusTitle")}
              </h2>
              <ul className="mt-5 list-none space-y-4 p-0 text-gray/85">
                {focus.map(item => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-green/20 text-gray">
                      <CheckIcon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="border-y border-gray/10 bg-[#f5f7f4] py-12 sm:py-16">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-6 lg:grid-cols-2 lg:gap-x-16">
            <div>
              <h2 className="text-2xl font-bold text-gray sm:text-3xl">
                {t(`${programId}.lessonTitle`)}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-gray/90 sm:text-lg">
                {t(`${programId}.lessonText`)}
              </p>
              {material && (
                <a
                  href={`https://materiales.certificacionmontessori.com/guias/${material}/`}
                  hrefLang="es"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex min-h-[44px] items-center font-semibold text-blue underline underline-offset-4"
                >
                  {t(`${programId}.sample`)}
                  <span aria-hidden="true" className="ml-2">↗</span>
                </a>
              )}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray sm:text-3xl">
                {t("common.requirementsTitle")}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-gray/85">
                {t("common.requirements")}
              </p>
              <Link
                to={localizedPath(isGuide ? "/diplomados/#plan" : "/diplomados/#comparar")}
                className="mt-3 inline-flex min-h-[44px] items-center font-semibold text-blue underline underline-offset-4"
              >
                {t(isGuide ? "common.coreLink" : "common.back")}
              </Link>
            </div>
          </div>
        </section>

        <section className="bg-gray py-12 text-white sm:py-16">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-6 lg:grid-cols-2 lg:gap-x-16">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">
                {t("common.credentialTitle")}
              </h2>
              <p className="mt-5 leading-relaxed text-white/85">
                {t(
                  program.tipo === "guia"
                    ? "common.guideCredential"
                    : "common.diplomaCredential"
                )}
              </p>
            </div>
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">
                {t("common.faqTitle")}
              </h2>
              <div className="mt-5 divide-y divide-white/20 border-y border-white/20">
                <details className="py-4">
                  <summary className="cursor-pointer font-semibold">
                    {t(`${programId}.question`)}
                  </summary>
                  <p className="mt-3 leading-relaxed text-white/90">
                    {t(`${programId}.answer`)}
                  </p>
                </details>
                <details className="py-4">
                  <summary className="cursor-pointer font-semibold">
                    {t("common.faqOnlineQuestion")}
                  </summary>
                  <p className="mt-3 leading-relaxed text-white/80">
                    {t("common.faqOnlineAnswer")}
                  </p>
                </details>
                <details className="py-4">
                  <summary className="cursor-pointer font-semibold">
                    {t("common.faqDurationQuestion")}
                  </summary>
                  <p className="mt-3 leading-relaxed text-white/80">
                    {t("common.faqDurationAnswer", { duration })}
                  </p>
                </details>
                <details className="py-4">
                  <summary className="cursor-pointer font-semibold">
                    {t("common.faqCostQuestion")}
                  </summary>
                  <p className="mt-3 leading-relaxed text-white/80">
                    {t(`common.initialPayment.${billing}`, {
                      duration,
                      usd: program.priceUsd,
                      price: program.priceMx,
                      fee: INSCRIPCION_PRECIO.priceMx,
                      total: getTotalPagoCheckout(program.checkoutLabel).toLocaleString("es-MX"),
                    })}{" "}
                    <Link className="font-semibold text-white underline underline-offset-4" to={localizedPath("/diplomados/#certificacion_internacional")}>
                      {t("compare.breakdown")}
                    </Link>
                  </p>
                </details>
              </div>
              <AdmissionLink programId={programId} position="program_questions" />
            </div>
          </div>
        </section>

        <ProfessorsSection />
        <ProgramDirectory excludeProgramId={programId} />
      </article>
    </Layout>
  )
}

export const Head = ({ location, pageContext }) => {
  const t = getT(location.pathname, "programs")
  const language = LANGUAGES[pageContext.language]?.htmlLang || "es-MX"
  const pageUrl = `https://certificacionmontessori.com${location.pathname}`
  const program = getProgramaById(pageContext.programId)
  const duration = getT(location.pathname, "diplomados")(`programas.${program.id}.duration`)
  const description = t(`${program.id}.seoDescription`, { duration })
  const schema = buildCourseSchema({
    pageUrl,
    name: t(`${pageContext.programId}.title`),
    description,
    duration: program.duration,
    credential: program.tipo === "guia"
      ? getT(location.pathname, "common")("schema.credencial.nombre")
      : undefined,
    teaches: t(`${program.id}.focus`, { returnObjects: true }),
    language,
    programId: pageContext.programId,
  })

  return (
    <>
      <link
        rel="preload"
        as="image"
        href="/backgrounds/diplomados.webp"
        media="(min-width: 768px)"
        fetchPriority="high"
      />
      <Seo
        title={t(`${pageContext.programId}.seoTitle`)}
        description={description}
        pathname={location.pathname}
        schema={[schema]}
      />
    </>
  )
}

export default ProgramLandingPage
