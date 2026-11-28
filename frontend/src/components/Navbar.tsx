import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Sprout, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { t } = useTranslation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex min-h-[40px] items-center rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
      isActive
        ? 'bg-[#DCFCE7] font-semibold text-[#166534]'
        : 'text-[#647067] hover:bg-[#F8FAF7] hover:text-[#172B1F]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5EDE5] bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link to="/" aria-label={t('common.appName')} className="rounded-lg">
          <BrandLogo />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1.5 lg:flex">
          <NavLink to="/" end className={navLinkClass}>
            {t('navigation.home')}
          </NavLink>
          <NavLink to="/regional-crops" className={navLinkClass}>
            {t('navigation.exploreByDistrict')}
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            {t('navigation.about')}
          </NavLink>
          <Link
            to="/recommend"
            className="mx-2 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#166534] px-4 py-2 text-sm font-semibold whitespace-nowrap text-white shadow-xs transition-colors hover:bg-[#14532D]"
          >
            <Sprout className="h-4 w-4 shrink-0" aria-hidden="true" />
            {t('navigation.getRecommendation')}
          </Link>
          <LanguageSwitcher />
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          <LanguageSwitcher />
          <button
            type="button"
            className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg border border-[#E5EDE5] bg-white text-[#172B1F] hover:bg-[#F8FAF7]"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? t('navigation.closeMenu') : t('navigation.openMenu')}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile"
          className="border-t border-[#E5EDE5] bg-white px-4 py-3 lg:hidden"
        >
          <ul className="flex flex-col gap-1.5">
            <li>
              <NavLink
                to="/"
                end
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block rounded-lg px-3.5 py-2.5 text-sm font-semibold ${
                    isActive ? 'bg-[#DCFCE7] text-[#166534]' : 'text-[#172B1F] hover:bg-[#F8FAF7]'
                  }`
                }
              >
                {t('navigation.home')}
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/regional-crops"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block rounded-lg px-3.5 py-2.5 text-sm font-semibold ${
                    isActive ? 'bg-[#DCFCE7] text-[#166534]' : 'text-[#172B1F] hover:bg-[#F8FAF7]'
                  }`
                }
              >
                {t('navigation.exploreByDistrict')}
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/about"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block rounded-lg px-3.5 py-2.5 text-sm font-semibold ${
                    isActive ? 'bg-[#DCFCE7] text-[#166534]' : 'text-[#172B1F] hover:bg-[#F8FAF7]'
                  }`
                }
              >
                {t('navigation.about')}
              </NavLink>
            </li>
            <li className="pt-1.5">
              <Link
                to="/recommend"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#166534] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#14532D]"
              >
                <Sprout className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t('navigation.getRecommendation')}
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
