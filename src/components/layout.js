import * as React from "react"
import "../styles/global.css"
import Nav from "./nav"
import Footer from "./footer"
import "./../styles/wa.css"
import { useTranslation } from "react-i18next"
import { buildWhatsAppUrl } from "../data/contactoWhatsApp"
import { useLocalization } from "../i18n"
import TrackedActionLink from "./TrackedActionLink"
import AnalyticsConsent from "./AnalyticsConsent"

const Layout = ({ children }) => {
  const { t } = useTranslation("footer")
  const { language } = useLocalization()
  const whatsappInformesUrl = buildWhatsAppUrl(t("whatsapp.mensajeInformes"))

  return (
    <>
      <div className="min-h-screen">
        <div
          style={{
            margin: `0 auto`,
            maxWidth: `var(--size-content)`,
            padding: `var(--size-gutter)`,
          }}
        >
          <Nav />
          <main id="contenido" tabIndex={-1}>{children}</main>

          <div className="relative bg-gray">
            <Footer />
          </div>

          <div id="wa" className="wa__widget_container" role="complementary" aria-label="WhatsApp">
            <TrackedActionLink
              target="_blank"
              rel="noopener noreferrer"
              aria-label={"WhatsApp: " + t("whatsapp.solicitaInformes")}
              href={whatsappInformesUrl}
              eventName="click_whatsapp"
              eventParams={{
                language,
                landing_path: typeof window === "undefined" ? "" : window.location.pathname,
                cta_position: "floating_widget",
                lead_channel: "whatsapp",
              }}
            >

              <span className="wa__btn_popup" aria-hidden="true">
                <span className="wa__btn_popup_icon" />
              </span>
            </TrackedActionLink>
          </div>
        </div>
      </div>
      <AnalyticsConsent />
    </>
  )
}
export default Layout
