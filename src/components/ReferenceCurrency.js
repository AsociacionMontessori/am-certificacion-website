import React, { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

// Browsing preference only; never determine billing or tax eligibility from it.
const preference = "ammac-reference-currency"

export function useReferenceCurrency() {
  const [coin, setCoin] = useState("MXN")
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(preference) === "USD") setCoin("USD")
    } catch {
      // Storage is optional.
    }
  }, [])
  const choose = value => {
    setCoin(value)
    try {
      window.sessionStorage.setItem(preference, value)
    } catch {
      // Private browsing may block storage. Selection still works in memory.
    }
  }
  return { coin, choose, useMxn: coin === "MXN" }
}

export default function ReferenceCurrency({ coin, choose }) {
  const { t } = useTranslation("common")
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-semibold text-white">
      <span>{t("currency.reference")}</span>
      <div role="group" aria-label={t("currency.reference")} className="inline-flex gap-1 rounded-xl bg-white p-1">
        {["MXN", "USD"].map(value => (
          <button
            type="button"
            key={value}
            aria-pressed={coin === value}
            className={"min-h-[40px] rounded-lg px-4 " + (coin === value ? "bg-[#005668] text-white" : "text-[#005668] hover:bg-slate-100")}
            onClick={() => choose(value)}
          >
            {value}
          </button>
        ))}
      </div>
    </div>
  )
}
