import * as React from "react"
import { Link } from "gatsby"
import { ArrowRightIcon } from "@heroicons/react/24/outline"
import { useTranslation } from "react-i18next"
import { useLocalization } from "../../i18n"
import { PROGRAM_LANDING_ROUTES } from "../../data/programLandingRoutes"
import {
  getProgramaById,
  getTotalPagoCheckout,
  INSCRIPCION_PRECIO,
  programaTienePromoInscripcionIncluida,
} from "../../data/programasOferta"
import { buildWhatsAppUrl } from "../../data/contactoWhatsApp"
import ReferenceCurrency from "../ReferenceCurrency"
import TrackedActionLink from "../TrackedActionLink"

const ProgramComparison = ({ currency }) => {
  const { t } = useTranslation("programs")
  const { localizedPath, language } = useLocalization()
  const { useMxn, coin, choose } = currency
  const price = entry => `$${useMxn ? entry.priceMx : entry.priceUsd} ${coin}`

  return (
    <section
      id="comparar"
      aria-labelledby="compare-title"
      className="relative bg-[#f5f8f6] px-4 py-10 text-gray sm:px-8 sm:py-14"
    >
      <div className="mx-auto max-w-5xl">
        <div id="prices" className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 id="compare-title" className="font-sans text-2xl font-bold text-[#004b5a] sm:text-4xl">
              {t("compare.heading")}
            </h2>
            <p className="mt-2 leading-relaxed">{t("compare.intro")}</p>
          </div>
          <div className="rounded-xl bg-[#005668] px-3 py-1.5">
            <ReferenceCurrency coin={coin} choose={choose} />
          </div>
        </div>
        <ul className="mt-5 divide-y divide-[#d8e5e2] overflow-hidden rounded-xl border border-[#d8e5e2] bg-white">
          {PROGRAM_LANDING_ROUTES.map(({ id, slug }) => {
            const program = getProgramaById(id)
            const billing = program.tipo === "guia"
              ? "monthly"
              : programaTienePromoInscripcionIncluida(program.checkoutLabel) ? "included" : "course"
            return (
              <li key={id}>
                <Link
                  to={localizedPath(`/diplomados/${slug}/`)}
                  className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-3 hover:bg-[#edf8f6] focus-visible:outline-offset-[-4px] sm:grid-cols-[minmax(0,1fr)_6rem_13rem_auto] sm:px-6 sm:py-4"
                >
                  <span className="min-w-0">
                    <span className="block font-bold text-blue group-hover:underline sm:text-lg">
                      {t(`${id}.shortTitle`)}
                    </span>
                    <span className="block text-sm text-gray">{t(`${id}.stage`)}</span>
                  </span>
                  <span className="flex flex-wrap items-baseline gap-x-2 text-sm sm:contents">
                    <span className="text-gray sm:text-base">
                      {t(`diplomados:programas.${id}.duration`)}
                    </span>
                    <span aria-hidden="true" className="sm:hidden">·</span>
                    <span className="flex flex-wrap items-baseline gap-x-1 sm:block">
                      <strong className="block text-base">{price(program)}</strong>
                      {t(`compare.${billing}`)}
                    </span>
                    {billing === "course" && (
                      <span className="block w-full font-semibold sm:col-start-3 sm:row-start-2">
                        {t("compare.firstProgram", {
                          total: getTotalPagoCheckout(program.checkoutLabel).toLocaleString("es-MX"),
                        })}
                      </span>
                    )}
                  </span>
                  <ArrowRightIcon
                    className="col-start-2 row-start-1 row-end-3 h-5 w-5 text-blue sm:col-start-4 sm:row-end-2"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            )
          })}
        </ul>
        <p className="mt-4 max-w-3xl pr-4 text-sm leading-relaxed">
          {t("compare.enrollment", { fee: `$${INSCRIPCION_PRECIO.priceMx} MXN` })}{" "}
          <a className="font-bold text-blue underline underline-offset-4" href="#certificacion_internacional">
            {t("compare.breakdown")}
          </a>
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          <p className="font-semibold">{t("compare.help")}</p>
          <TrackedActionLink
            href={buildWhatsAppUrl(t("compare.message"))}
            target="_blank"
            rel="noopener noreferrer"
            eventName="click_whatsapp"
            eventParams={{
              language,
              program_id: "general_training",
              landing_path: localizedPath("/diplomados/"),
              cta_position: "program_compare",
              lead_channel: "whatsapp",
            }}
            className="inline-flex min-h-[48px] items-center justify-center rounded-lg bg-[#116341] px-5 py-3 text-center font-bold text-white hover:bg-[#07482e]"
          >
            {t("common.whatsapp")}
          </TrackedActionLink>
        </div>
      </div>
    </section>
  )
}

export default ProgramComparison
