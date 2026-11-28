import { useTranslation } from 'react-i18next';
import { setAppLanguage, type SupportedLanguage } from '../i18n';

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const current: SupportedLanguage = i18n.language === 'kn' ? 'kn' : 'en';

  const buttonClass = (active: boolean) =>
    `min-h-[34px] rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
      active
        ? 'bg-[#166534] text-white shadow-xs'
        : 'text-[#647067] hover:bg-[#DCFCE7]/60 hover:text-[#172B1F]'
    }`;

  return (
    <div
      role="group"
      aria-label={t('common.languageSwitcherLabel')}
      className="inline-flex items-center gap-0.5 rounded-lg border border-[#E5EDE5] bg-[#F8FAF7] p-0.5"
    >
      <button
        type="button"
        aria-pressed={current === 'en'}
        onClick={() => setAppLanguage('en')}
        className={buttonClass(current === 'en')}
      >
        EN
      </button>
      <button
        type="button"
        aria-pressed={current === 'kn'}
        onClick={() => setAppLanguage('kn')}
        className={buttonClass(current === 'kn')}
      >
        ಕನ್ನಡ
      </button>
    </div>
  );
}
