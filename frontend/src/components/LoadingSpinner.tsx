import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  label?: string;
}

export function LoadingSpinner({ label }: LoadingSpinnerProps) {
  const { t } = useTranslation();

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#E5EDE5] bg-white py-14 text-center"
    >
      <Loader2 className="h-8 w-8 animate-spin text-[#166534]" aria-hidden="true" />
      <p className="text-sm font-medium text-[#647067]">{label ?? t('common.loading')}</p>
    </div>
  );
}
