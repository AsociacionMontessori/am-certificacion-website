import React from "react"
import { Disclosure } from "@headlessui/react"
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline"
import { StaticImage } from "gatsby-plugin-image"
import { useTranslation } from "react-i18next"
import { useLocalization } from "../i18n"
import LanguageSelector from "./LanguageSelector"

const navigation = [
  { key: "nav.diplomados", path: "/diplomados/" },
  { key: "nav.publicaciones", path: "/publicaciones/" },
  {
    key: "nav.escuelaParaNinos",
    href: "https://kalpilli.com/",
    external: true,
  },
  { key: "nav.directorioEscuelas", path: "/directorio/" },
  { key: "nav.contacto", path: "/contact/" },
]

export default function Nav() {
  const { t } = useTranslation()
  const { localizedPath, originalPath } = useLocalization()

  return (
    <Disclosure as="header" className="ammac-head">
      {({ open, close }) => (
        <div className="ammac-toolbar" onKeyDown={event => {
          if (open && event.key === "Escape") close()
        }}>
          <a href="#contenido" className="ammac-skip">{t("nav.saltar")}</a>
          <a href={localizedPath("/")} className="ammac-logo">
            <StaticImage
              src="../images/lasc.png"
              alt={t("nav.logoAlt")}
              width={70}
              formats={["auto", "webp", "avif"]}
              loading="eager"
              placeholder="none"
            />
          </a>
          <Disclosure.Button className="ammac-toggle rounded-lg text-gray hover:bg-gray hover:text-white">
            <span className="sr-only">{t(open ? "nav.cerrarMenu" : "nav.abrirMenu")}</span>
            {open ? <XMarkIcon aria-hidden="true" /> : <Bars3Icon aria-hidden="true" />}
          </Disclosure.Button>
          <Disclosure.Panel as="nav" static data-open={open} className="ammac-menu" aria-label={t("nav.principal")}>
            {navigation.map(item => (
              <a
                key={item.key}
                href={item.external ? item.href : localizedPath(item.path)}
                aria-current={item.path === originalPath ? "page" : undefined}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
              >
                {t(item.key)}
              </a>
            ))}
          </Disclosure.Panel>
          <LanguageSelector />
          <a className="ammac-students" href="https://alumnos.certificacionmontessori.com/">
            {t("nav.alumnos")}
          </a>
        </div>
      )}
    </Disclosure>
  )
}
