import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Sprout } from 'lucide-react';

export function HeroSection() {
  const { t } = useTranslation();

  return (
    <section className="border-b border-[#E5EDE5] bg-white">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-lg border border-[#E5EDE5] bg-[#F8FAF7] px-3 py-1.5 text-xs font-semibold text-[#166534]">
            <Sprout className="h-4 w-4 shrink-0 text-[#22C55E]" aria-hidden="true" />
            <span>
              {t('common.appName')} · {t('common.tagline')}
            </span>
          </div>

          <h1 className="hero-heading font-extrabold text-[#172B1F]">
            {t('dashboard.heroHeading')}
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-[#647067] sm:text-lg">
            {t('dashboard.heroDescription')}
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Link
              to="/recommend"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#166534] px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#14532D] sm:text-base"
            >
              {t('dashboard.heroCta')}
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link
              to="/regional-crops"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#E5EDE5] bg-[#F8FAF7] px-5 py-3 text-sm font-semibold text-[#172B1F] transition-colors hover:border-[#166534]/40 hover:bg-[#DCFCE7]/50 sm:text-base"
            >
              <MapPin className="h-4 w-4 shrink-0 text-[#166534]" aria-hidden="true" />
              {t('dashboard.heroSecondaryCta')}
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <figure className="overflow-hidden rounded-2xl border border-[#E5EDE5] bg-[#F8FAF7] shadow-sm">
            <img
              src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1000&q=80"
              alt="Green agricultural farmland rows under clear daylight"
              className="aspect-[4/3] w-full object-cover"
              loading="eager"
            />
            <figcaption className="border-t border-[#E5EDE5] bg-white px-4 py-3 text-xs leading-relaxed text-[#647067]">
              {t('dashboard.heroImageCaption')}
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
