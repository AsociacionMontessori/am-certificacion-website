import { useNeuroCheckout } from "../../hooks/useNeuroCheckout"
import * as React from "react"
import { Link } from "gatsby"
import { useTranslation } from "react-i18next"
import { getT, useLocalization } from "../../i18n"
import CheckoutPageShell from "../../components/checkout/CheckoutPageShell"
import Seo from "../../components/seo"
import DatosBancariosCard from "../../components/inscripcion/DatosBancariosCard"
import ApartarInscripcionForm from "../../components/checkout/ApartarInscripcionForm"
import { useVisitorGeo } from "../../hooks/useVisitorGeo"
import { INSCRIPCION_PRECIO } from "../../data/programasOferta"

const InscripcionPagarPage = ({ location }) => {
  const neuro = useNeuroCheckout(location.search)
  const amount = neuro ? "$" + neuro.priceMx : undefined
  const { t } = useTranslation("checkout")
  const { localizedPath } = useLocalization()
  const { esMexico } = useVisitorGeo()
  const [currency, setCurrency] = React.useState("")
  // Only the neuro package accepts a currency choice. The regular checkout
  // uses the fixed catalog SKU; don't display its USD estimate as a charge.
  const coin = neuro ? currency || (esMexico ? "MXN" : "USD") : "MXN"
  const prices = neuro || INSCRIPCION_PRECIO
  const price = coin === "MXN" ? `$${prices.priceMx}` : `$${prices.priceUsd}`

  return (
    <CheckoutPageShell
      title={t(neuro ? "neuroPay.title" : "payPage.title")}
      description={t(neuro ? "neuroPay.included" : "payPage.description")}
      backTo="/diplomados"
    >
      {neuro && (
        <label className="block mb-4">
          {t("neuroPay.card")}{" "}
          <select value={coin} onChange={e => setCurrency(e.target.value)}>
            <option value="MXN">MXN ${neuro.priceMx}</option>
            <option value="USD">USD ${neuro.priceUsd}</option>
          </select>
        </label>
      )}
      <ApartarInscripcionForm key={neuro ? "neuro" : "general"} visitanteEnMexico={esMexico} neuro={neuro} coin={coin} price={price} cancelHref="/diplomados" />

      <div className="my-6 flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-gray/20" />
        <span className="text-xs font-medium uppercase tracking-wide text-gray">
          {t("payPage.transferDivider")}
        </span>
        <span className="h-px flex-1 bg-gray/20" />
      </div>

      <DatosBancariosCard compact montoReferencia={amount} esMexico={esMexico} />

      <div className="mt-4 space-y-3">
        <Link
          to={localizedPath("/inscripcion/transferencia") + (neuro ? "?programa=neuro" : "")}
          className="min-h-[48px] w-full inline-flex items-center justify-center px-6 py-3 rounded-full font-semibold text-white bg-[#006579]"
        >
          {t("payPage.transferInstructions")}
        </Link>
      </div>

      <p className="mt-6 text-xs text-gray text-center leading-relaxed">
        {t("payPage.alreadyPaid")}{" "}
        <Link to={localizedPath("/inscripcion/completar")} className="text-blue underline font-medium">
          {t("payPage.continueStep2")}
        </Link>
      </p>

      <p className="mt-2 text-xs text-gray text-center leading-relaxed">
        {t("common.contactQuestions")}{" "}
        <a href="mailto:admin@certificacionmontessori.com" className="text-blue underline font-medium">
          admin@certificacionmontessori.com
        </a>
      </p>
    </CheckoutPageShell>
  )
}

export const Head = ({ location }) => {
  const t = getT(location.pathname, "checkout")
  return (
    <Seo
      title={t("payPage.seoTitle")}
      description={t("payPage.seoDescription")}
      pathname={location.pathname}
      robots="noindex,follow"
    />
  )
}

export default InscripcionPagarPage
