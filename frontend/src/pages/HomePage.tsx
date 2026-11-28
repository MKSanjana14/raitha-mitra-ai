import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CloudRain,
  Droplets,
  Layers,
  MapPin,
  RefreshCw,
  Sprout,
} from 'lucide-react';
import { FeatureCard } from '../components/FeatureCard';
import { HeroSection } from '../components/HeroSection';

export function HomePage() {
  const { t } = useTranslation();

  const features = [
    {
      title: t('dashboard.features.smartRecTitle'),
      description: t('dashboard.features.smartRecDesc'),
      icon: Sprout,
      highlight: false,
    },
    {
      title: t('dashboard.features.soilTitle'),
      description: t('dashboard.features.soilDesc'),
      icon: Layers,
      highlight: false,
    },
    {
      title: t('dashboard.features.rainfallTitle'),
      description: t('dashboard.features.rainfallDesc'),
      icon: CloudRain,
      highlight: false,
    },
    {
      title: t('dashboard.features.waterTitle'),
      description: t('dashboard.features.waterDesc'),
      icon: Droplets,
      highlight: false,
    },
    {
      title: t('dashboard.features.rotationTitle'),
      description: t('dashboard.features.rotationDesc'),
      icon: RefreshCw,
      highlight: true,
    },
    {
      title: t('regionalExplorer.title'),
      description: t('regionalExplorer.subtitle'),
      icon: MapPin,
      highlight: false,
    },
  ];

  const steps = [
    { num: '1', title: t('dashboard.step1Title'), desc: t('dashboard.step1Desc') },
    { num: '2', title: t('dashboard.step2Title'), desc: t('dashboard.step2Desc') },
    { num: '3', title: t('dashboard.step3Title'), desc: t('dashboard.step3Desc') },
  ];

  return (
    <div className="bg-[#F8FAF7]">
      <HeroSection />

      {/* Features Section */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-16">
        <div className="max-w-3xl space-y-3">
          <h2 className="page-heading font-bold text-[#172B1F]">{t('dashboard.introHeading')}</h2>
          <p className="text-base leading-relaxed text-[#647067]">{t('dashboard.introBody')}</p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <FeatureCard
              key={feature.title}
              title={feature.title}
              description={feature.description}
              icon={feature.icon}
              highlight={feature.highlight}
            />
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-[#E5EDE5] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-16">
          <div className="max-w-2xl">
            <h2 className="page-heading font-bold text-[#172B1F]">
              {t('dashboard.howItWorksTitle')}
            </h2>
            <p className="mt-2 text-base text-[#647067]">{t('dashboard.howItWorksSubtitle')}</p>
          </div>

          <ol className="relative mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <li
                key={step.num}
                className="relative flex flex-col rounded-2xl border border-[#E5EDE5] bg-[#F8FAF7] p-6"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#166534] text-sm font-bold text-white">
                  {step.num}
                </span>
                <h3 className="mt-4 text-base font-bold text-[#172B1F] sm:text-lg">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#647067]">{step.desc}</p>
              </li>
            ))}
          </ol>

          <div className="mt-10">
            <Link
              to="/recommend"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#166534] px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#14532D] sm:text-base"
            >
              {t('dashboard.heroCta')}
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
