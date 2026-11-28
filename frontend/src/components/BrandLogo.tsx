import { useTranslation } from 'react-i18next';

interface BrandLogoProps {
  compact?: boolean;
}

export function BrandLogo({ compact = false }: BrandLogoProps) {
  const { t } = useTranslation();

  return (
    <span className="inline-flex items-center gap-3">
      <svg
        width="38"
        height="38"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0 shadow-xs rounded-xl"
      >
        <rect width="64" height="64" rx="16" fill="#166534" />
        <path
          d="M32 50V29M32 29C32 19 41 13 50 14C50 24 43 32 32 29ZM32 35C32 27 24 21 15 22C15 31 22 37 32 35Z"
          stroke="#22C55E"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M22 50H42" stroke="#DCFCE7" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <span className="flex flex-col text-left leading-tight">
        <span className="text-base font-bold tracking-tight text-[#172B1F] sm:text-lg">
          {t('common.appName')}
        </span>
        {!compact && (
          <span className="text-xs font-medium text-[#647067]">
            {t('common.tagline')}
          </span>
        )}
      </span>
    </span>
  );
}
