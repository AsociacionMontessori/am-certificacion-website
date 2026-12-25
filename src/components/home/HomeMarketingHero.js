import * as React from "react"
import { useRef } from "react"
import { Link } from "gatsby"
import { StaticImage } from "gatsby-plugin-image"
import { useTranslation, Trans } from "react-i18next"
import DiplomadoCountdown from "./DiplomadoCountdown"
import {
  BENEFICIOS_HERO,
  INSCRIPCION_MARKETING,
  PROGRAMAS_DESTACADOS,
  TRUST_BADGES,
} from "../../data/marketingPrograms"
import { buildWhatsAppUrl } from "../../data/contactoWhatsApp"
import { PROGRAM_LANDING_ROUTES, getProgramLandingRoute } from "../../data/programLandingRoutes"
import TrackedActionLink from "../TrackedActionLink"
import { useLocalization } from "../../i18n"
import ReferenceCurrency, { useReferenceCurrency } from "../ReferenceCurrency"

const PROGRAM_VISUALS = {
  inscripcion: {
    eyebrow: "Inicio",
    coverClass: "from-blue via-green to-yellow",
    panelClass: "bg-[#006579]",
  },
  cosmica: {
    eyebrow: "Grandes Lecciones",
    coverClass: "from-red via-yellow to-green",
    panelClass: "bg-[#b81157]",
  },
  neuro: {
    eyebrow: "Cerebro y aprendizaje",
    coverClass: "from-green via-blue to-white",
    panelClass: "bg-[#116341]",
  },
  taller: {
    eyebrow: "6 a 12 años",
    coverClass: "from-gray via-blue to-green",
    panelClass: "bg-gray/90",
  },
  casa: {
    eyebrow: "3 a 6 años",
    coverClass: "from-yellow via-orange to-red",
    panelClass: "bg-[#9a421c]",
  },
  nido: {
    eyebrow: "0 a 3 años",
    coverClass: "from-green via-yellow to-white",
    panelClass: "bg-[#116341]",
  },
}

const getProgramVisual = (programa) =>
  PROGRAM_VISUALS[programa.id] || PROGRAM_VISUALS.inscripcion

// Show the educational options first, not the standalone enrollment purchase.
const PROGRAMAS_ALBUM = [
  ...PROGRAM_LANDING_ROUTES.map(route => PROGRAMAS_DESTACADOS.find(p => p.id === route.id)),
  ...PROGRAMAS_DESTACADOS.filter(({ id }) => id === "inscripcion"),
]

const parsePriceAmount = (price) =>
  Number(String(price || "").replace(/,/g, "")) || 0

const getLowestProgramPrice = (tipo, useMxn) =>
  PROGRAMAS_DESTACADOS.filter((programa) => programa.tipo === tipo)
    .map((programa) => (useMxn ? programa.priceMx : programa.priceUsd))
    .filter(Boolean)
    .sort((a, b) => parsePriceAmount(a) - parsePriceAmount(b))[0] || null

const PaymentClarity = ({ coin, inscripcionPrice, useMxn }) => {
  const { t } = useTranslation("home")
  // PROGRAMAS_DESTACADOS remapea tipo: guia→"Certificación", diplomado→"Diplomado".
  const guiaDesde = getLowestProgramPrice("Certificación", useMxn)
  const diplomadoDesde = getLowestProgramPrice("Diplomado", useMxn)

  return (
    <div className="mt-4 border-t border-white/15 pt-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-[#a1f3dc]">
        {t("pagos.titulo")}
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <p className="text-sm font-bold text-white">{t("pagos.hoy.titulo")}</p>
          <p className="text-xs leading-relaxed text-white/90">
            <Trans
              i18nKey="pagos.hoy.texto"
              ns="home"
              components={{ fuerte: <strong className="text-white" /> }}
              values={{ precio: inscripcionPrice, coin }}
            />
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-sm font-bold text-white">{t("pagos.despues.titulo")}</p>
          <p className="text-xs leading-relaxed text-white/90">
            <Trans
              i18nKey="pagos.despues.texto"
              ns="home"
              components={{ fuerte: <strong className="text-white" /> }}
              values={{ guia: guiaDesde, diplomado: diplomadoDesde, coin }}
            />
          </p>
        </div>
      </div>
    </div>
  )
}

const ProgramAlbumCard = ({ programa, coin, useMxn }) => {
  const { t } = useTranslation("home")
  const { localizedPath } = useLocalization()
  const price = useMxn ? programa.priceMx : programa.priceUsd
  const anchor = useMxn ? programa.anchorPriceMx : programa.anchorPriceUsd
  const route = getProgramLandingRoute(programa.id)
  const visual = getProgramVisual(programa)
  const title = t(`programas.${programa.id}.titulo`, { defaultValue: programa.title })

  return (
    <article className="program-album-link snap-start shrink-0 w-[min(82vw,310px)] sm:w-[296px]">
      <div className="program-album-card relative grid h-full grid-rows-[auto_1fr] overflow-hidden rounded-lg bg-white text-black shadow-2xl shadow-black/30 ring-1 ring-white/30 transition duration-200">
        <div className={`program-album-cover relative min-h-[176px] bg-gradient-to-br ${visual.coverClass} p-4 transition duration-200`}>
          <div className="absolute inset-y-0 left-0 w-8 bg-black/20" aria-hidden="true" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/10" aria-hidden="true" />
          <div className="relative flex h-full flex-col justify-between">
            <div className="flex items-start">
              <span className="rounded-md bg-white/90 px-2.5 py-1 text-[11px] font-bold uppercase text-gray">
                {t(`programas.${programa.id}.tipo`, { defaultValue: programa.tipo })}
              </span>
            </div>
            <div>
              <p className="text-xs font-semibold text-white/90">
                {t(`programas.${programa.id}.eyebrow`, { defaultValue: visual.eyebrow })}
              </p>
              <h3 className="mt-1 max-w-[13rem] text-2xl font-bold leading-tight text-white drop-shadow-md">
                {title}
              </h3>
            </div>
          </div>
        </div>

        <div className="flex min-h-[250px] flex-col p-4">
          <div className="flex flex-col gap-2 text-xs font-semibold text-gray">
            {programa.duration && (
              <span className="inline-flex w-fit shrink-0 whitespace-nowrap rounded-md bg-blue/10 px-2.5 py-1 text-[#005668]">
                {t(`programas.${programa.id}.duracion`, { defaultValue: programa.duration })}
              </span>
            )}
            <span className="leading-relaxed">
              {t(`programas.${programa.id}.subtitulo`, { defaultValue: programa.subtitle })}
            </span>
          </div>
          <div className="mt-4 flex items-end gap-2">
            {anchor && <span className="text-sm text-gray line-through">${anchor}</span>}
            <span className="text-3xl font-bold text-[#005668]">${price}</span>
            <span className="mb-1 text-xs font-semibold text-gray">{coin}</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-gray">
            {t(`programas.${programa.id}.notaPrecio`, {
              defaultValue: programa.priceNote,
              coin,
              precio: price,
              inscripcion: useMxn ? INSCRIPCION_MARKETING.priceMx : INSCRIPCION_MARKETING.priceUsd,
            })}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {programa.featured && programa.id === "cosmica" && (
              <span className="rounded-md bg-green/20 px-2 py-1 text-xs font-semibold text-emerald-900">
                {t("programaCard.masAccesible")}
              </span>
            )}
            {programa.promoInscripcionIncluida && (
              <span className="rounded-md bg-green/20 px-2 py-1 text-xs font-semibold text-emerald-900">
                {t("programaCard.inscripcionIncluida")}
              </span>
            )}
            {programa.featured && programa.id !== "cosmica" && !programa.promoInscripcionIncluida && (
              <span className="rounded-md bg-yellow/30 px-2 py-1 text-xs font-semibold text-black">
                {t("programaCard.popular")}
              </span>
            )}
          </div>
          <div className="mt-auto pt-4">
            {route && (
              <Link
                to={localizedPath(`/diplomados/${route.slug}/`)}
                aria-label={t("programs:common.detailsFor", { program: title })}
                className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 py-2 text-sm font-bold text-white after:absolute after:inset-0 focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-blue ${visual.panelClass}`}
              >
                <span>{t("programs:common.details")}<span className="sr-only">: {title}</span></span>
                <span aria-hidden="true">→</span>
              </Link>
            )}
            <Link
              to={localizedPath(programa.cta)}
              className={route
                ? "relative mt-1 flex min-h-[44px] items-center justify-center text-sm font-bold text-blue underline underline-offset-4"
                : "flex min-h-[44px] items-center justify-center rounded-lg bg-[#006579] px-3 py-2 text-sm font-bold text-white after:absolute after:inset-0"}
            >
              {route ? t("programaCard.ctaInscribeteYPaga") : t("programaCard.ctaPagarInscripcion")}
              {route && <span className="sr-only">: {title}</span>}
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}

const ProgramAlbumDeck = ({ coin, useMxn }) => {
  const { t } = useTranslation("home")
  const { localizedPath } = useLocalization()
  const railRef = useRef(null)

  const scrollPrograms = (direction) => {
    const rail = railRef.current
    if (!rail) return
    const card = rail.querySelector(".program-album-link")
    const amount = card ? card.getBoundingClientRect().width + 16 : 320
    rail.scrollBy({ left: direction * amount, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })
  }

  return (
    <div className="mt-10 lg:mt-12">
      <div className="mb-4 flex flex-col gap-3 px-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase text-[#a1f3dc]">
            {t("catalogo.eyebrow")}
          </p>
          <h2 className="mt-1 text-xl font-bold text-white sm:text-2xl">
            {t("catalogo.titulo")}
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-white/90">
            {t("catalogo.descripcion")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollPrograms(-1)}
            className="min-h-[40px] rounded-lg border border-white/30 bg-white/10 px-3 text-sm font-semibold text-white transition hover:bg-white/20"
            aria-label={t("catalogo.anteriores")}
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => scrollPrograms(1)}
            className="min-h-[40px] rounded-lg border border-white/30 bg-white/10 px-3 text-sm font-semibold text-white transition hover:bg-white/20"
            aria-label={t("catalogo.siguientes")}
          >
            →
          </button>
          <Link
            to={localizedPath("/diplomados/#comparar")}
            className="min-h-[40px] rounded-lg bg-white px-3 py-2 text-sm font-bold text-[#005668] transition hover:bg-white/90"
          >
            {t("catalogo.comparar")}
          </Link>
        </div>
      </div>
      <div
        ref={railRef}
        className="program-album-rail -mx-4 flex gap-4 overflow-x-auto px-4 pb-5 pt-1 snap-x snap-mandatory scroll-smooth sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
        aria-label={t("catalogo.titulo")}
      >
        {PROGRAMAS_ALBUM.map((programa) => (
          <ProgramAlbumCard
            key={programa.id}
            programa={programa}
            coin={coin}
            useMxn={useMxn}
          />
        ))}
      </div>
    </div>
  )
}


const HomeMarketingHero = () => {
  const { t } = useTranslation("home")
  const { language, localizedPath } = useLocalization()
  const { coin, choose, useMxn } = useReferenceCurrency()
  const inscripcionPrice = useMxn
    ? INSCRIPCION_MARKETING.priceMx
    : INSCRIPCION_MARKETING.priceUsd
  const anchorInscripcion = useMxn
    ? INSCRIPCION_MARKETING.anchorPriceMx
    : INSCRIPCION_MARKETING.anchorPriceUsd

  const whatsappDudasUrl = buildWhatsAppUrl(
    t("whatsapp.mensajeDudas", {
      defaultValue:
        "Hola, estoy revisando los diplomados Montessori en línea y tengo algunas dudas antes de inscribirme. ¿Me pueden orientar?",
    })
  )

  return (
    <section
      id="home"
      className="relative isolate overflow-hidden bg-[#112b30]"
    >
      <StaticImage
        src="../../../static/backgrounds/home.webp"
        layout="fullWidth"
        breakpoints={[840, 1200, 1672]}
        loading="eager"
        placeholder="none"
        formats={["auto"]}
        className="!absolute inset-0 h-[54rem] w-full"
        alt={t("hero.imagenAlt")}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[54rem] bg-gradient-to-b from-black/75 via-black/65 to-[#112b30]"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-10 pt-8 sm:px-8 sm:pb-16 lg:px-12 lg:pt-16">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-10 lg:items-start">
          {/* Columna principal — mensaje de marketing */}
          <div className="space-y-4 lg:space-y-6">
            <p className="text-xs sm:text-sm uppercase tracking-widest text-[#aceda0] font-semibold">
              {t("hero.eyebrow")}
            </p>
            <h1 className="text-3xl font-bold text-white sm:text-5xl lg:text-6xl leading-tight">
              <Trans
                i18nKey="hero.titulo"
                ns="home"
                components={{ enLinea: <span className="text-[#a1f3dc]" /> }}
              />
            </h1>
            <p className="text-base sm:text-lg text-white max-w-xl leading-relaxed">
              {t("hero.descripcion")}
            </p>
            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
              <Link
                to={localizedPath("/diplomados/#prices")}
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-white px-6 py-3 text-center font-bold text-[#005668] hover:bg-teal-50"
              >
                {t("hero.verProgramas")}
              </Link>
              <Link
                to={localizedPath("/inscripcion/pagar")}
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-white/60 bg-[#006579] px-6 py-3 text-center font-bold text-white hover:bg-[#004b5a]"
              >
                {t("hero.ctaInscribete")}
              </Link>
            </div>
            <div className="flex flex-col sm:items-start">
              <TrackedActionLink
                href={whatsappDudasUrl}
                eventName="click_whatsapp"
                eventParams={{
                  language,
                  program_id: "general_training",
                  landing_path: localizedPath("/"),
                  cta_position: "home_intro",
                  lead_channel: "whatsapp",
                }}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] inline-flex items-center justify-center px-4 py-2 rounded-full font-semibold text-white border border-white/50 bg-black/20 hover:bg-black/40 transition-colors text-center gap-2"
              >
                <span aria-hidden="true" className="text-lg leading-none">
                  💬
                </span>
                <span className="flex flex-col items-start text-left leading-tight sm:items-center sm:text-center">
                  <span className="text-sm sm:text-base">{t("whatsapp.titulo")}</span>
                  <span className="text-xs font-normal text-white/85">
                    {t("whatsapp.subtitulo")}
                  </span>
                </span>
              </TrackedActionLink>
            </div>
            <p className="text-sm text-white/90 max-w-xl leading-relaxed">
              {t("hero.quienesSomos")}
            </p>

            <ul className="flex flex-wrap gap-2">
              {TRUST_BADGES.map((badge, index) => (
                <li
                  key={badge}
                  className="rounded-full bg-black/25 px-3 py-1 text-xs text-white border border-white/20"
                >
                  ✓ {t(`hero.badges.${index}`, { defaultValue: badge })}
                </li>
              ))}
            </ul>

          </div>

          {/* Columna oferta + countdown */}
          <div className="space-y-4">
            <article className="rounded-3xl border-2 border-white/30 bg-black/45 backdrop-blur-lg p-5 sm:p-6 shadow-2xl">
              <p className="text-xs font-semibold uppercase tracking-wide text-yellow mb-1">
                {t("oferta.badge", { defaultValue: INSCRIPCION_MARKETING.badge })}
              </p>
              <h2 className="text-xl font-bold text-white sm:text-2xl">
                {t("oferta.titulo")}
              </h2>
              <p className="text-sm text-white/85 mt-1 mb-4">
                {t("oferta.subtitulo")}
              </p>

              <DiplomadoCountdown variant="dark" />
              <div className="mt-4">
                <ReferenceCurrency coin={coin} choose={choose} />
              </div>

              <div className="mt-5 rounded-2xl bg-gradient-to-r from-green/25 to-blue/25 border border-white/20 p-4">
                <p className="text-xs text-white/90 mb-1">{t("oferta.inscripcionPortal")}</p>
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-lg text-white/90 line-through">${anchorInscripcion}</span>
                  <span className="text-4xl font-bold text-white">${inscripcionPrice}</span>
                  <span className="text-sm text-white/80">{coin}</span>
                </div>
                <p className="text-xs text-white/90 mt-2">
                  {t("oferta.beneficioNota", {
                    beneficio: t("oferta.beneficioUnica", {
                      defaultValue: INSCRIPCION_MARKETING.beneficioUnica,
                    }),
                  })}
                </p>
              </div>

              <PaymentClarity
                coin={coin}
                inscripcionPrice={inscripcionPrice}
                useMxn={useMxn}
              />

              <div className="mt-4 grid grid-cols-1 gap-2 min-[375px]:grid-cols-2">
                {BENEFICIOS_HERO.slice(0, 4).map((b, index) => (
                  <div
                    key={b.title}
                    className="rounded-xl bg-white/5 border border-white/10 p-2.5"
                  >
                    <span className="text-lg">{b.icon}</span>
                    <p className="text-xs font-semibold text-white mt-0.5">
                      {t(`beneficios.${index}.titulo`, { defaultValue: b.title })}
                    </p>
                    <p className="text-[11px] text-white/70 leading-snug">
                      {t(`beneficios.${index}.texto`, { defaultValue: b.text })}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </div>

        <ProgramAlbumDeck coin={coin} useMxn={useMxn} />
      </div>
    </section>
  )
}

export default HomeMarketingHero
