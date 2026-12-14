import "./src/styles/global.css"
import wrapPage from "./src/i18n/wrap-page"
import { maybeRedirectToBrowserLanguage } from "./src/i18n/browser-language"

const { initializeAnalyticsConsent } = require("./src/utils/analyticsConsent")
const {
  registerAnalyticsNavigation,
  trackAttributedArrival,
  trackPageView,
} = require("./src/utils/analytics")

const { createEditorialVisits } = require("./src/utils/editorialVisits")
let recordEditorialVisit = () => {}

export const wrapPageElement = wrapPage

export const onClientEntry = () => {
  recordEditorialVisit = createEditorialVisits(
    window, process.env.GATSBY_EDITORIAL_MATOMO === "enabled",
    process.env.GATSBY_EDITORIAL_UMAMI_SITE
  )
  initializeAnalyticsConsent()
  maybeRedirectToBrowserLanguage()
}

export const onRouteUpdate = ({ location }) => {
  registerAnalyticsNavigation(location)
  trackPageView(location)
  trackAttributedArrival(location)
  recordEditorialVisit()
}
