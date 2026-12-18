import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLocale } from '../context/LocaleContext';
import { CRAFT_BINDING_IMAGE, HERO_LIBRARY_IMAGE } from '../data/books';

export function AboutPage() {
  const { t } = useLocale();

  return (
    <div className="bg-[#0B0B0D] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Intro */}
        <header className="max-w-3xl">
          <p className="text-xs tracking-[0.14em] text-[#C8A464]">{t.about.kicker}</p>
          <h1 className="mt-4 font-editorial text-4xl sm:text-5xl font-semibold leading-[1.08] text-[#F4F1EA]">
            {t.about.title}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[#9C978E]">{t.about.lead}</p>
        </header>

        {/* Full-bleed editorial photograph */}
        <div className="mt-12 overflow-hidden rounded-sm border border-white/[0.08] aspect-[16/8] bg-[#131317]">
          <img
            src={HERO_LIBRARY_IMAGE}
            alt="BookVerse Tashkent Reading Salon"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>

        {/* Manifesto */}
        <section className="mt-16 grid grid-cols-1 gap-10 border-b border-white/[0.08] pb-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-editorial text-3xl font-semibold text-[#F4F1EA]">
              {t.about.manifestoTitle}
            </h2>
          </div>
          <div className="space-y-5 text-[15px] leading-relaxed text-[#9C978E] lg:col-span-8 max-w-2xl">
            <p>{t.about.manifestoP1}</p>
            <p>{t.about.manifestoP2}</p>
          </div>
        </section>

        {/* Three Curatorial Pillars */}
        <section className="mt-16 border-b border-white/[0.08] pb-16">
          <h2 className="font-editorial text-3xl font-semibold text-[#F4F1EA]">
            {t.about.pillarsTitle}
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="border border-white/[0.08] bg-[#131317] p-7 rounded-sm">
              <h3 className="font-sans text-base font-semibold text-[#F4F1EA]">
                {t.about.pillar1Title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#9C978E]">{t.about.pillar1Desc}</p>
            </div>
            <div className="border border-white/[0.08] bg-[#131317] p-7 rounded-sm">
              <h3 className="font-sans text-base font-semibold text-[#F4F1EA]">
                {t.about.pillar2Title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#9C978E]">{t.about.pillar2Desc}</p>
            </div>
            <div className="border border-white/[0.08] bg-[#131317] p-7 rounded-sm">
              <h3 className="font-sans text-base font-semibold text-[#F4F1EA]">
                {t.about.pillar3Title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#9C978E]">{t.about.pillar3Desc}</p>
            </div>
          </div>
        </section>

        {/* Reading Salon Visit */}
        <section className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#F4F1EA]">
                {t.about.salonTitle}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#9C978E] max-w-xl">
                {t.about.salonBody}
              </p>

              <dl className="mt-8 space-y-4 border-t border-white/[0.08] pt-6 text-sm">
                <div>
                  <dt className="text-xs text-[#6E6A63]">{t.contact.addressLabel}</dt>
                  <dd className="mt-1 text-[#F4F1EA]">{t.about.salonAddress}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6E6A63]">{t.contact.hoursLabel}</dt>
                  <dd className="mt-1 text-[#F4F1EA]">{t.about.salonHours}</dd>
                </div>
              </dl>
            </div>

            <div className="mt-8">
              <Link
                to="/catalog"
                className="inline-flex items-center gap-2 rounded-sm bg-[#C8A464] px-6 py-3 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors"
              >
                <span>{t.about.ctaCatalog}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-sm border border-white/[0.08] bg-[#131317] lg:col-span-6">
            <img
              src={CRAFT_BINDING_IMAGE}
              alt={t.about.salonTitle}
              referrerPolicy="no-referrer"
              loading="lazy"
              className="h-full w-full object-cover min-h-[280px]"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
