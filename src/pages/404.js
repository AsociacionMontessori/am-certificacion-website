import * as React from "react"
import Layout from "../components/layout"
import Seo from "../components/seo"

const NotFoundPage = () => (
  <Layout>
    <section className="bg-[#005668] px-5 py-16 text-center text-white md:py-28">
      <p className="font-bold tracking-widest">404</p>
      <h1 className="mt-3 text-4xl font-bold md:text-6xl">No encontramos esta página</h1>
      <p className="mx-auto mt-5 max-w-lg leading-relaxed">
        Revisa la dirección o continúa desde uno de estos enlaces.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-4">
        <a href="/" className="rounded-xl bg-white px-6 py-3 font-semibold text-blue">Volver al inicio</a>
        <a href="/diplomados/" className="rounded-xl border border-white px-6 py-3 font-semibold">Ver diplomados</a>
      </div>
    </section>
  </Layout>
)

export const Head = () => (
  <Seo
    title="404: Recurso no encontrado"
    pathname="/404.html"
    description="Página no encontrada."
    robots="noindex,nofollow"
  />
)

export default NotFoundPage
