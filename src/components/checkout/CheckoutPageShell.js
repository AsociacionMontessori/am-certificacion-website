import * as React from "react"
import { Link } from "gatsby"
import { useTranslation } from "react-i18next"
import { useLocalization } from "../../i18n"
import Layout from "../layout"
import InscripcionAyudaWhatsApp from "../inscripcion/InscripcionAyudaWhatsApp"

const CheckoutPageShell = ({ title, description, backTo = "/", children }) => {
  const { t } = useTranslation("checkout")
  const { localizedPath } = useLocalization()
  const backHref = /^https?:\/\//.test(backTo) ? backTo : localizedPath(backTo)

  return (
    <Layout>
      <div
        className="checkout-surface bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(0,75,95,.96), rgba(0,83,99,.91), rgba(14,81,62,.91)), var(--checkout-background, none)",
        }}
      >
      <section className="min-h-screen px-4 pt-3 sm:pt-7 pb-14">
        <div className="max-w-lg mx-auto">
          <Link
            to={backHref}
            className="inline-flex min-h-[44px] items-center text-sm font-semibold text-white hover:text-white mb-2"
          >
            ← {t("common.back")}
          </Link>
          <article className="bg-white rounded-3xl shadow-xl overflow-hidden">
            <header className="px-5 sm:px-6 py-5 border-b border-gray/10">
              <h1 className="text-xl sm:text-2xl font-bold text-[#005668] leading-snug">{title}</h1>
              {description && (
                <p className="mt-2 text-sm text-gray leading-relaxed">{description}</p>
              )}
            </header>
            <div className="px-5 sm:px-6 py-6 space-y-6">
              <InscripcionAyudaWhatsApp />
              {children}
            </div>
          </article>
        </div>
      </section>
      </div>
    </Layout>
  )
}

export default CheckoutPageShell
