import { useTranslation } from 'react-i18next';
import { AlertCircle } from 'lucide-react';

interface ErrorMessageProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorMessage({ title, message, onRetry }: ErrorMessageProps) {
  const { t } = useTranslation();

  return (
    <div
      role="alert"
      className="rounded-2xl border border-[#DC2626]/25 bg-red-50/90 p-5 text-[#991B1B]"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" aria-hidden="true" />
        <div className="space-y-2">
          <h2 className="text-base font-bold text-[#991B1B]">
            {title ?? t('errors.unableToLoad')}
          </h2>
          <p className="text-sm leading-relaxed text-[#7F1D1D]">{message}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-1 inline-flex min-h-[40px] items-center rounded-lg border border-[#DC2626]/30 bg-white px-4 py-2 text-xs font-semibold text-[#991B1B] transition-colors hover:bg-red-100"
            >
              {t('common.tryAgain')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
