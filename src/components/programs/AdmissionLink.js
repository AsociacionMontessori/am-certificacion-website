import * as React from "react"
import { ChatBubbleLeftRightIcon } from "@heroicons/react/24/outline"
import { useTranslation } from "react-i18next"
import { useLocalization } from "../../i18n"
import { buildWhatsAppUrl } from "../../data/contactoWhatsApp"
import TrackedActionLink from "../TrackedActionLink"

export default function AdmissionLink({ programId, position }) {
  const { t } = useTranslation("programs")
  const { language, originalPath, localizedPath } = useLocalization()
  const primary = position === "program_offer"
  return (
    <TrackedActionLink
      href={buildWhatsAppUrl(t("common.whatsappMessage", { program: t(`${programId}.shortTitle`) }))}
      target="_blank"
      rel="noopener noreferrer"
      eventName="click_whatsapp"
      eventParams={{
        language,
        program_id: programId,
        landing_path: localizedPath(originalPath),
        cta_position: position,
        lead_channel: "whatsapp",
      }}
      className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md px-4 py-3 text-center font-bold transition-colors ${primary
        ? "mt-5 w-full bg-[#116341] text-white hover:bg-[#07482e]"
        : "mt-6 bg-green text-gray hover:bg-yellow"}`}
    >
      <ChatBubbleLeftRightIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
      {t("common.whatsapp")}
    </TrackedActionLink>
  )
}
