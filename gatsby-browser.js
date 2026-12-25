import "./src/styles/global.css"
import wrapPage from "./src/i18n/wrap-page"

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
}

export const onRouteUpdate = ({ location }) => {
  registerAnalyticsNavigation(location)
  trackPageView(location)
  trackAttributedArrival(location)
  recordEditorialVisit()
}
