import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, CheckCircle2, Info, RefreshCw } from 'lucide-react';
import { pickLocalized } from '../i18n';
import type { CropRecommendationItem, RotationSuggestion } from '../types/crop';

interface RotationCardProps {
  currentCrop: CropRecommendationItem;
  rotation: RotationSuggestion | null;
}

export function RotationCard({ currentCrop, rotation }: RotationCardProps) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;

  if (!rotation || rotation.status === 'Unavailable') {
    return (
      <section
        aria-labelledby="rotation-heading"
        className="rounded-2xl border border-[#E5EDE5] bg-white p-6 shadow-xs"
      >
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 id="rotation-heading" className="text-lg font-bold text-[#172B1F] sm:text-xl">
            {t('recommendations.rotationHeading')}
          </h2>
        </div>
        <p className="mt-3 text-sm text-[#647067]">
          {rotation
            ? pickLocalized(lang, rotation.reason, rotation.reason_kn)
            : t('common.noDataAvailable')}
        </p>
      </section>
    );
  }

  if (rotation.status === 'Unsuitable') {
    return (
      <section
        aria-labelledby="rotation-heading"
        className="rounded-2xl border border-[#E5EDE5] bg-white p-6 shadow-xs"
      >
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 id="rotation-heading" className="text-lg font-bold text-[#172B1F] sm:text-xl">
            {t('recommendations.rotationHeading')}
          </h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[#647067]">
          {pickLocalized(lang, rotation.reason, rotation.reason_kn)}
        </p>
      </section>
    );
  }

  const isProvisional = rotation.status === 'Provisional';
  const currentCropName = pickLocalized(lang, currentCrop.crop_name, currentCrop.crop_name_kn);
  const currentSeasonName = pickLocalized(lang, currentCrop.season, currentCrop.season_kn);
  const nextCropName = pickLocalized(lang, rotation.crop_name, rotation.crop_name_kn);
  const nextSeasonName = pickLocalized(lang, rotation.season, rotation.season_kn);
  const reasonText = pickLocalized(lang, rotation.reason, rotation.reason_kn);
  const noteText = pickLocalized(lang, rotation.agronomic_note, rotation.agronomic_note_kn);

  return (
    <section
      aria-labelledby="rotation-heading"
      className="rounded-2xl border border-[#22C55E]/40 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
            <RefreshCw className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 id="rotation-heading" className="text-lg font-bold text-[#172B1F] sm:text-xl">
            {t('recommendations.rotationHeading')}
          </h2>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold ${
            isProvisional
              ? 'border border-[#F59E0B]/50 bg-amber-50 text-amber-900'
              : 'bg-[#166534] text-white'
          }`}
        >
          {isProvisional ? (
            <Info className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          {t(`recommendations.rotationStatuses.${rotation.status}`)}
        </span>
      </div>

      <div className="mt-6 grid items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
        <article className="rounded-xl border border-[#E5EDE5] bg-[#F8FAF7] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#647067]">
            {t('recommendations.currentSeasonCrop')}
          </p>
          <h3 className="mt-1.5 text-xl font-bold text-[#172B1F]">{currentCropName}</h3>
          <p className="mt-1 text-sm text-[#647067]">
            {currentSeasonName} {t('recommendations.seasonSuffix')}
          </p>
          <p className="mt-3 inline-block rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#166534] border border-[#E5EDE5]">
            {t('recommendations.scoreLabel')}: {currentCrop.suitability_score}/100 (
            {t(`recommendations.suitabilityLabels.${currentCrop.suitability_status}`)})
          </p>
        </article>

        <div className="flex items-center justify-center" aria-hidden="true">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#22C55E]/40 bg-[#DCFCE7] text-[#166534]">
            <ArrowRight className="hidden h-5 w-5 md:block" />
            <ArrowDown className="block h-5 w-5 md:hidden" />
          </span>
        </div>

        <article className="rounded-xl border border-[#22C55E]/40 bg-[#DCFCE7]/30 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#166534]">
            {t('recommendations.nextSeasonSuggestion')}
          </p>
          <h3 className="mt-1.5 text-xl font-bold text-[#172B1F]">{nextCropName}</h3>
          <p className="mt-1 text-sm text-[#647067]">
            {nextSeasonName} {t('recommendations.seasonSuffix')}
          </p>
          {rotation.suitability_score !== null && (
            <p className="mt-2 text-sm font-semibold text-[#166534]">
              {t('recommendations.validatedScore')} {rotation.suitability_score}/100
            </p>
          )}
          <p className="mt-2.5 text-xs leading-relaxed text-[#647067]">{reasonText}</p>

          {rotation.crop_id && (
            <Link
              to={`/crops/${rotation.crop_id}`}
              className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#166534] hover:underline"
            >
              {t('crops.exploreCrop', { crop: nextCropName })}
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          )}
        </article>
      </div>

      {noteText && (
        <div className="mt-5 rounded-xl border border-[#E5EDE5] bg-[#F8FAF7] p-4 text-sm leading-relaxed text-[#647067]">
          <strong className="font-semibold text-[#172B1F]">
            {t('recommendations.agronomicContext')}{' '}
          </strong>
          {noteText}
        </div>
      )}
    </section>
  );
}
