import React from "react"
import { useTranslation } from "react-i18next"
import "./time.css"

// Keep build-only Tailwind/DaisyUI configuration out of the browser bundle.
const milestones = [
  ["fundacion", "1965"],
  ["kalpilli", "1966"],
  ["muestraPedagogica", "1967"],
  ["creacionEscuelas", "1970"],
  ["tabasco", "1984"],
  ["sanPedroDeLosPinos", "1992"],
  ["escuelasRurales", "1997"],
  ["certificacionesInternacionales", "2005"],
  ["certificacionesEnLinea", "2014"],
  ["proyectosInternacionales", "2016"],
  ["selloEditorial", "2018"],
  ["covid", "2020"],
  ["estandaresAmi", "2023"],
  ["sesentaAnios", "2025"],
  ["rvoe", "2026"],
]

export default function Timeline() {
  const { t } = useTranslation("home")
  return (
    <section id="sobrenosotros" className="mx-auto max-w-4xl px-6 py-14 text-gray dark:text-white">
      <h2 className="mb-8 text-3xl font-bold md:text-5xl">{t("timeline.titulo")}</h2>
      <ol className="ammac-timeline">
        {milestones.map(([key, year]) => (
          <li key={key}>
            <details>
              <summary>
                <time dateTime={year}>{year}</time>
                <span>{t("timeline.items." + key + ".titulo")}</span>
              </summary>
              <p className="pb-6 leading-relaxed md:text-lg">
                {t("timeline.items." + key + ".contenido")}
              </p>
            </details>
          </li>
        ))}
      </ol>
    </section>
  )
}
