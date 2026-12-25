import BuenFinOffers from "../components/promotions/BuenFinOffers"
import * as React from 'react';
import { useEffect } from 'react';
import { useTranslation, Trans } from 'react-i18next';
import '../styles/global.css';
import { redirectStripeCheckoutReturn } from '../utils/stripeCheckoutReturn';
import { getT } from '../i18n';
import Layout from '../components/layout';
import Seo from '../components/seo';
import { StaticImage } from 'gatsby-plugin-image';
import Timeline from '../components/timeline/timeline';
import MarcoPedagogico from '../components/marcoPedagogico';
import HomeMarketingHero from '../components/home/HomeMarketingHero';

const IndexPage = ({ location }) => {
  const { t } = useTranslation('home');

  useEffect(() => {
    redirectStripeCheckoutReturn(location)
  }, [location?.search])

  const phrases = t("marquee.frases", { returnObjects: true })

  return (
    <Layout>
      <>
        <HomeMarketingHero />
        <BuenFinOffers />
        <section id="work" className="relative py-5 z-10 bg-white dark:bg-gray lg:pt-0">
          <div className="mx-auto max-w-7xl px-6 lg:px-12 xl:px-6 2xl:px-0 pt-10">
            <div data-rellax-speed="-3" data-rellax-xs-speed="0" data-rellax-mobile-speed="0" className="rellax flex flex-wrap items-center gap-6 selection:text-white selection:bg-red selection:bg-opacity-20">
              <h2 className="pt-5 text-3xl text-red font-bold dark:text-white sm:text-4xl md:text-5xl xl:text-6xl">{t('educacion.titulo')}</h2>
              <p className="text-base text-black dark:text-white md:text-2xl">
                <Trans
                  i18nKey="educacion.p1"
                  ns="home"
                  components={{ destacado: <span className="text-[#006579] underline dark:text-white underline-offset-4 dark:selection:bg-red selection:bg-blue dark:decoration-red" /> }}
                />
              </p>
            </div>
          </div>
          <ul className="mx-auto my-8 grid max-w-7xl gap-5 px-6 text-lg leading-relaxed text-gray dark:text-white md:grid-cols-3 lg:px-12">
            {phrases.map(phrase => (
              <li key={phrase} className="border-l-4 border-blue pl-4 italic">{phrase}</li>
            ))}
          </ul>
          <section className="relative isolate overflow-hidden bg-[#065367] px-5 py-14 text-center text-white md:py-24">
            <div aria-hidden="true">
              <StaticImage
                src="../images/banners/map.png"
                alt=""
                layout="fullWidth"
                breakpoints={[480, 768, 1024, 1440]}
                formats={["auto", "webp"]}
                placeholder="none"
                loading="lazy"
                className="!absolute inset-0 -z-10 h-full w-full opacity-20"
              />
            </div>
            <h2>
              <span className="mb-2 block text-lg md:text-2xl">{t('certificacionInternacional.encabezado')}</span>
              <span className="text-3xl font-bold md:text-5xl">{t('certificacionInternacional.titulo')}</span>
            </h2>
            <div className="my-7 flex flex-wrap justify-center gap-2 md:gap-8" aria-hidden="true">
              <StaticImage src="../images/countries/mex.png" alt="" width={56} className="w-7 md:w-14" placeholder="none" />
              <StaticImage src="../images/countries/eua.png" alt="" width={56} className="w-7 md:w-14" placeholder="none" />
              <StaticImage src="../images/countries/col.png" alt="" width={56} className="w-7 md:w-14" placeholder="none" />
              <StaticImage src="../images/countries/arg.png" alt="" width={56} className="w-7 md:w-14" placeholder="none" />
              <StaticImage src="../images/countries/can.png" alt="" width={56} className="w-7 md:w-14" placeholder="none" />
              <StaticImage src="../images/countries/ale.png" alt="" width={56} className="w-7 md:w-14" placeholder="none" />
              <StaticImage src="../images/countries/eng.png" alt="" width={56} className="w-7 md:w-14" placeholder="none" />
            </div>
            <p className="mx-auto max-w-2xl text-base leading-relaxed md:text-xl">
              {t("certificacionInternacional.reconocimiento")}
            </p>
          </section>
          <Timeline />
        </section>
        <MarcoPedagogico />
      </>
    </Layout>
  )
}

export const Head = ({ location }) => {
  const t = getT(location.pathname, 'home')
  return (
    <Seo
      title={t('seo.title')}
      pathname={location.pathname}
      description={t('seo.description')}
    />
  )
}
export default IndexPage
