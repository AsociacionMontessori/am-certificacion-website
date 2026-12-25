import * as React from "react"
import { WHATSAPP_INSCRIPCION_URL } from "../../data/contactoWhatsApp"

import { useTranslation } from "react-i18next"

export default function InscripcionAyudaWhatsApp({ className = "" }) {
  const { t } = useTranslation("checkout")
  return (
    <aside data-enrollment-help className={`rounded-xl border border-green/45 bg-green/10 px-4 py-2 text-sm text-emerald-950 ${className}`}>
      {t("help.question")}{" "}
      <a
        href={WHATSAPP_INSCRIPCION_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[40px] items-center font-semibold underline underline-offset-2"
      >
        {t("help.contact")}
      </a>
    </aside>
  )
}
