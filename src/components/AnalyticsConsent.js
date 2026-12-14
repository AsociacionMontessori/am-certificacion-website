import * as React from "react"
import { Link } from "gatsby"
import { XMarkIcon } from "@heroicons/react/24/outline"
import { useTranslation } from "react-i18next"
import { useLocalization } from "../i18n"
const {
  getAnalyticsConsent,
  setAnalyticsConsent,
} = require("../utils/analyticsConsent")
const { trackAttributedArrival, trackPageView } = require("../utils/analytics")
const {
  createAnalyticsConsentDomController,
} = require("../utils/analyticsConsentDom")

let dismissed = false
const AUTO_MINIMIZE_MS = 12000

const AnalyticsConsent = () => {
  const { t } = useTranslation("common")
  const { localizedPath } = useLocalization()
  const closeButton = React.useRef(null)
  const focusOnOpen = React.useRef(false)
  const domController = React.useMemo(
    () => createAnalyticsConsentDomController(),
    []
  )
  const [choice, setChoice] = React.useState("unknown")
  const [open, setOpen] = React.useState(false)
  const bar = React.useRef(null)
  const [autoMinimize, setAutoMinimize] = React.useState(false)

  React.useEffect(() => {
    const current = getAnalyticsConsent()
    setChoice(current)
    setOpen(current === "unknown" && !dismissed)
    setAutoMinimize(current === "unknown" && !dismissed)

    const reopen = () => {
      domController.captureOpener()
      focusOnOpen.current = true
      setChoice(getAnalyticsConsent())
      setAutoMinimize(false)
      setOpen(true)
    }
    return domController.subscribeOpen(reopen)
  }, [domController])

  React.useEffect(() => {
    if (!open || !focusOnOpen.current) return
    focusOnOpen.current = false
    domController.focusEntry(closeButton.current)
  }, [domController, open])

  React.useEffect(() => {
    return domController.setPanelOpen(open)
  }, [domController, open])

  React.useEffect(() => {
    if (!open || !autoMinimize || choice !== "unknown") return undefined

    const timeout = window.setTimeout(() => {
      setOpen(false)
      dismissed = true
      setAutoMinimize(false)
    }, AUTO_MINIMIZE_MS)

    return () => window.clearTimeout(timeout)
  }, [autoMinimize, choice, open])

  const minimize = () => {
    setOpen(false)
    dismissed = true
    setAutoMinimize(false)
    domController.restoreOpener()
  }

  const choose = next => {
    if (!setAnalyticsConsent(next)) return
    setChoice(next)
    setOpen(false)
    setAutoMinimize(false)
    if (next === "granted") {
      trackPageView(window.location)
      trackAttributedArrival(window.location)
    }
    domController.restoreOpener()
  }

  React.useEffect(() => {
    if (!open || !bar.current) return
    const root = document.documentElement
    const resize = () => root.style.setProperty("--consent-height", bar.current.offsetHeight + "px")
    resize()
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null
    observer?.observe(bar.current)
    return () => {
      observer?.disconnect()
      root.style.removeProperty("--consent-height")
    }
  }, [open])

  if (!open) return null

  return (
    <aside
      ref={bar}
      aria-label={t("analyticsConsent.title")}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-blueAccessible/20 bg-white px-4 py-2 text-gray shadow-lg"
      style={{ maxHeight: "45vh", overflowY: "auto", paddingBottom: "max(8px, env(safe-area-inset-bottom))" }}
      data-consent-state={choice}
      onPointerEnter={() => setAutoMinimize(false)}
      onFocusCapture={() => setAutoMinimize(false)}
      onKeyDown={event => { if (event.key === "Escape") minimize() }}
    >
      <div className="relative mx-auto flex max-w-6xl flex-col gap-2 md:flex-row md:items-center md:gap-4 md:pr-12">
        <p className="flex-1 pr-10 text-sm leading-snug md:pr-0">
          {t("analyticsConsent.body")}{" "}
          <Link to={localizedPath("/privacy/")} className="font-semibold text-blueAccessible underline">
            {t("analyticsConsent.privacy")}
          </Link>
        </p>
        <div className="grid shrink-0 grid-cols-2 gap-2">
          {["denied", "granted"].map(state => (
            <button
              key={state}
              type="button"
              onClick={() => choose(state)}
              className="min-h-[44px] rounded border border-blueAccessible px-3 text-sm font-semibold text-blueAccessible hover:bg-blueAccessible/10 focus:ring-2 focus:ring-red"
            >
              {t(state === "granted" ? "analyticsConsent.accept" : "analyticsConsent.reject")}
            </button>
          ))}
        </div>
        <button
          ref={closeButton}
          type="button"
          onClick={minimize}
          className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-blueAccessible focus:ring-2 focus:ring-red"
          aria-label={t("analyticsConsent.close")}
        >
          <XMarkIcon className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </aside>
  )
}

export default AnalyticsConsent
