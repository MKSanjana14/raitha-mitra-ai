import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CloudRain,
  Droplets,
  GitCompare,
  Layers,
  RefreshCw,
} from 'lucide-react';
import { pickLocalized } from '../i18n';
import type { CropRecommendationItem, SuitabilityStatus } from '../types/crop';

interface CropCardProps {
  crop: CropRecommendationItem;
  isTopPick?: boolean;
  isCompared?: boolean;
  onToggleCompare?: (cropId: number) => void;
}

const STATUS_BADGE_STYLES: Record<SuitabilityStatus, string> = {
  'Highly Suitable': 'bg-[#166534] text-white',
  Suitable: 'bg-[#DCFCE7] text-[#166534] border border-[#22C55E]/40',
  Moderate: 'bg-amber-50 text-amber-900 border border-[#F59E0B]/50',
};

const SCORE_BAR_STYLES: Record<SuitabilityStatus, string> = {
  'Highly Suitable': 'bg-[#166534]',
  Suitable: 'bg-[#22C55E]',
  Moderate: 'bg-[#F59E0B]',
};

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80';

export function CropCard({
  crop,
  isTopPick = false,
  isCompared = false,
  onToggleCompare,
}: CropCardProps) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [imgSrc, setImgSrc] = useState(crop.image_url || FALLBACK_IMAGE);

  const cropTitle = pickLocalized(lang, crop.crop_name, crop.crop_name_kn);
  const seasonLabel = pickLocalized(lang, crop.season, crop.season_kn);
  const soilsLabel =
    lang === 'kn' && crop.suitable_soils_kn && crop.suitable_soils_kn.length > 0
      ? crop.suitable_soils_kn.join(', ')
      : crop.suitable_soils.join(', ');
  const rainfallLabel = pickLocalized(
    lang,
    crop.rainfall_suitability,
    crop.rainfall_suitability_kn
  );
  const reasonLabel = pickLocalized(lang, crop.reason_en, crop.reason_kn);

  const hasValidRotation =
    crop.rotation_suggestion &&
    crop.rotation_suggestion.crop_id &&
    (crop.rotation_suggestion.status === 'Confirmed' ||
      crop.rotation_suggestion.status === 'Provisional');

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E5EDE5] bg-white shadow-xs transition-all duration-200 hover:shadow-md">
      <div className="relative">
        <img
          src={imgSrc}
          alt={cropTitle}
          onError={() => setImgSrc(FALLBACK_IMAGE)}
          className="aspect-[16/10] w-full object-cover"
          loading="lazy"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold shadow-xs ${
              STATUS_BADGE_STYLES[crop.suitability_status]
            }`}
          >
            {t(`recommendations.suitabilityLabels.${crop.suitability_status}`)}
          </span>
          {isTopPick && (
            <span className="rounded-lg border border-[#E5EDE5] bg-white px-2.5 py-1 text-xs font-bold text-[#166534] shadow-xs">
              {t('recommendations.topMatch')}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#172B1F] sm:text-xl">{cropTitle}</h3>
            <p className="text-xs font-medium text-[#647067] sm:text-sm">
              {seasonLabel} {t('recommendations.seasonSuffix')}
            </p>
          </div>
          <div className="shrink-0 rounded-xl border border-[#E5EDE5] bg-[#F8FAF7] px-3 py-1.5 text-right">
            <span className="block text-[11px] font-medium text-[#647067]">
              {t('recommendations.scoreLabel')}
            </span>
            <span className="text-base font-extrabold text-[#166534] sm:text-lg">
              {crop.suitability_score}/100
            </span>
          </div>
        </div>

        {/* Score progress indicator */}
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#E5EDE5]">
          <div
            className={`h-full rounded-full ${SCORE_BAR_STYLES[crop.suitability_status]}`}
            style={{ width: `${Math.min(Math.max(crop.suitability_score, 0), 100)}%` }}
          />
        </div>

        {crop.local_cultivation_status && crop.local_cultivation_status !== 'Not Recorded' && (
          <div className="mt-3">
            <span
              className={`inline-block rounded-lg px-2.5 py-1 text-xs font-semibold ${
                crop.local_cultivation_status === 'Locally Cultivated'
                  ? 'border border-[#22C55E]/40 bg-[#DCFCE7] text-[#166534]'
                  : 'border border-[#E5EDE5] bg-[#F8FAF7] text-[#647067]'
              }`}
            >
              {t(`recommendations.localStatus.${crop.local_cultivation_status}`)}
            </span>
          </div>
        )}

        {reasonLabel && (
          <p className="mt-3 text-xs leading-relaxed text-[#647067] sm:text-sm">
            <strong className="font-semibold text-[#172B1F]">
              {t('recommendations.reasonLabel')}:{' '}
            </strong>
            {reasonLabel}
          </p>
        )}

        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#E5EDE5] pt-4 text-xs text-[#172B1F]">
          <div className="flex items-start gap-2">
            <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#166534]" aria-hidden="true" />
            <div>
              <dt className="font-semibold text-[#647067]">
                {t('recommendations.soilSuitability')}
              </dt>
              <dd className="font-medium">{soilsLabel}</dd>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <CloudRain className="mt-0.5 h-4 w-4 shrink-0 text-[#166534]" aria-hidden="true" />
            <div>
              <dt className="font-semibold text-[#647067]">{t('recommendations.rainfall')}</dt>
              <dd className="font-medium">{rainfallLabel}</dd>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Droplets className="mt-0.5 h-4 w-4 shrink-0 text-[#166534]" aria-hidden="true" />
            <div>
              <dt className="font-semibold text-[#647067]">{t('recommendations.waterNeed')}</dt>
              <dd className="font-medium">{t(`common.waterLevels.${crop.water_requirement}`)}</dd>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#166534]" aria-hidden="true" />
            <div>
              <dt className="font-semibold text-[#647067]">{t('recommendations.duration')}</dt>
              <dd className="font-medium">
                {crop.crop_duration_days} {t('common.days')}
              </dd>
            </div>
          </div>
        </dl>

        <div className="mt-auto flex flex-col gap-2 pt-5">
          <Link
            to={`/crops/${crop.crop_id}`}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#166534] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#14532D]"
          >
            {t('common.viewCropDetails')}
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>

          <div className="flex flex-wrap gap-2">
            {onToggleCompare && (
              <button
                type="button"
                aria-pressed={isCompared}
                onClick={() => onToggleCompare(crop.crop_id)}
                className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isCompared
                    ? 'border-[#166534] bg-[#DCFCE7] text-[#166534]'
                    : 'border-[#E5EDE5] bg-[#F8FAF7] text-[#172B1F] hover:bg-[#DCFCE7]/50'
                }`}
              >
                <GitCompare className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {isCompared
                  ? t('recommendations.comparedButton')
                  : t('recommendations.compareButton')}
              </button>
            )}

            {hasValidRotation && crop.rotation_suggestion?.crop_id && (
              <Link
                to={`/crops/${crop.rotation_suggestion.crop_id}`}
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E5EDE5] bg-[#F8FAF7] px-3 py-1.5 text-xs font-semibold text-[#166534] transition-colors hover:bg-[#DCFCE7]/50"
              >
                <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {t('recommendations.nextSeasonButton')}
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
