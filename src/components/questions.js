import React from "react"
import { useTranslation } from "react-i18next"

export const FAQ_SLUGS = [
    "queOfrece",
    "modalidad",
    "certificacion",
    "equipoDocente",
    "temas",
    "estructuraPedagogica",
    "estandaresAmi",
    "documentos",
    "informes",
    "ubicacion",
]

/** Preguntas/respuestas desde el namespace "faq": las mismas claves alimentan
    el texto visible y el schema JSON-LD FAQPage. */
export const getFaqItems = (t) =>
    FAQ_SLUGS.map((slug) => ({
        question: t(`items.${slug}.pregunta`),
        answer: t(`items.${slug}.respuesta`),
    }))

const Questions = () => {
    const { t } = useTranslation("faq")

    return (
        <div className="my-10 w-full max-w-4xl rounded-tl-3xl rounded-br-3xl bg-white px-5 py-8 text-gray sm:p-10">
            <div id="Preguntas Frecuentes">
                <h2 className="text-2xl font-bold text-red md:text-4xl">{t("titulo")}</h2>
                <p className="mt-3 leading-relaxed">{t("intro")}</p>
                <div className="mt-6 divide-y divide-gray/15 border-y border-gray/15">
                    {getFaqItems(t).map(item => (
                        <details key={item.question} className="py-1">
                            <summary className="cursor-pointer py-3 font-bold text-blue md:text-lg">
                                {item.question}
                            </summary>
                            <p className="pb-4 leading-relaxed">{item.answer}</p>
                        </details>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default Questions
