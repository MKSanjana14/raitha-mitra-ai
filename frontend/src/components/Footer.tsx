import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-[#E5EDE5] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-md space-y-3">
            <BrandLogo />
            <p className="text-sm leading-relaxed text-[#647067]">{t('footer.description')}</p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap gap-8 text-sm">
            <div>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#172B1F]">
                {t('footer.navHeading')}
              </h2>
              <ul className="space-y-2">
                <li>
                  <Link
                    to="/"
                    className="inline-block py-0.5 font-medium text-[#647067] transition-colors hover:text-[#166534]"
                  >
                    {t('navigation.home')}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/regional-crops"
                    className="inline-block py-0.5 font-medium text-[#647067] transition-colors hover:text-[#166534]"
                  >
                    {t('navigation.exploreByDistrict')}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/recommend"
                    className="inline-block py-0.5 font-medium text-[#647067] transition-colors hover:text-[#166534]"
                  >
                    {t('dashboard.heroCta')}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/about"
                    className="inline-block py-0.5 font-medium text-[#647067] transition-colors hover:text-[#166534]"
                  >
                    {t('navigation.about')}
                  </Link>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-[#E5EDE5] pt-6 text-xs text-[#647067] sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium text-[#172B1F]">
            {t('common.appName')} — {t('common.tagline')}
          </p>
          <p>{t('footer.advisoryNote')}</p>
        </div>
      </div>
    </footer>
  );
}
