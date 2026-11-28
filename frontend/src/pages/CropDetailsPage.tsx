import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CloudRain,
  Droplets,
  Layers,
  RefreshCw,
} from 'lucide-react';
import { ErrorMessage } from '../components/ErrorMessage';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { pickLocalized } from '../i18n';
import { fetchCropById } from '../services/api';
import type { CropDetail } from '../types/crop';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80';

export function CropDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const navigate = useNavigate();

  const [crop, setCrop] = useState<CropDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imgSrc, setImgSrc] = useState<string>(FALLBACK_IMAGE);

  const loadCrop = useCallback(async () => {
    const cropId = Number(id);
    if (!id || Number.isNaN(cropId) || cropId <= 0) {
      setError(t('errors.invalidCropId'));
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchCropById(cropId);
      setCrop(data);
      setImgSrc(data.image_url || FALLBACK_IMAGE);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.cropDetailFailed'));
    } finally {
      setIsLoading(false);
    }
  }, [id, t]);

  useEffect(() => {
    void loadCrop();
  }, [loadCrop]);

  const cropTitle = crop ? pickLocalized(lang, crop.crop_name, crop.name_kn) : '';
  const seasonLabel = crop ? pickLocalized(lang, crop.season_name, crop.season_name_kn) : '';
  const categoryLabel = crop ? pickLocalized(lang, crop.category, crop.category_kn) : '';
  const descriptionText = crop ? pickLocalized(lang, crop.description, crop.description_kn) : '';
  const soilsLabel =
    crop && lang === 'kn' && crop.suitable_soils_kn && crop.suitable_soils_kn.length > 0
      ? crop.suitable_soils_kn.join(', ')
      : crop?.suitable_soils.join(', ') ?? '';

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-6 inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#E5EDE5] bg-white px-4 py-2 text-sm font-semibold text-[#172B1F] shadow-xs transition-colors hover:bg-[#DCFCE7]/50"
      >
        <ArrowLeft className="h-4 w-4 shrink-0 text-[#166534]" aria-hidden="true" />
        {t('common.back')}
      </button>

      {isLoading && <LoadingSpinner label={t('crops.loadingDetail')} />}

      {!isLoading && error && (
        <ErrorMessage
          title={t('errors.cropDetailFailed')}
          message={error}
          onRetry={() => void loadCrop()}
        />
      )}

      {!isLoading && !error && crop && (
        <article className="overflow-hidden rounded-2xl border border-[#E5EDE5] bg-white shadow-sm">
          <div className="grid md:grid-cols-12">
            <div className="md:col-span-5">
              <img
                src={imgSrc}
                alt={cropTitle}
                onError={() => setImgSrc(FALLBACK_IMAGE)}
                className="h-full min-h-[280px] w-full object-cover"
              />
            </div>

            <div className="p-6 sm:p-8 md:col-span-7">
              <div className="flex flex-wrap gap-2">
                <span className="inline-block rounded-lg bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#166534]">
                  {seasonLabel} {t('recommendations.seasonSuffix')}
                </span>
                {categoryLabel && (
                  <span className="inline-block rounded-lg border border-[#E5EDE5] bg-[#F8FAF7] px-3 py-1 text-xs font-semibold text-[#647067]">
                    {categoryLabel}
                  </span>
                )}
              </div>

              <h1 className="page-heading mt-3 font-bold text-[#172B1F]">{cropTitle}</h1>
              <p className="mt-3 text-base leading-relaxed text-[#647067]">{descriptionText}</p>

              <dl className="mt-6 grid gap-4 border-t border-[#E5EDE5] pt-6 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-xl border border-[#E5EDE5] bg-[#F8FAF7] p-3.5">
                  <Layers className="mt-0.5 h-5 w-5 shrink-0 text-[#166534]" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#647067]">
                      {t('crops.suitableSoils')}
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-[#172B1F]">{soilsLabel}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-[#E5EDE5] bg-[#F8FAF7] p-3.5">
                  <CloudRain className="mt-0.5 h-5 w-5 shrink-0 text-[#166534]" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#647067]">
                      {t('crops.rainfallRange')}
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-[#172B1F]">
                      {crop.min_rainfall} – {crop.max_rainfall} {t('common.mm')}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-[#E5EDE5] bg-[#F8FAF7] p-3.5">
                  <Droplets className="mt-0.5 h-5 w-5 shrink-0 text-[#166534]" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#647067]">
                      {t('crops.waterRequirement')}
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-[#172B1F]">
                      {t(`common.waterLevels.${crop.water_requirement}`)}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-[#E5EDE5] bg-[#F8FAF7] p-3.5">
                  <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-[#166534]" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#647067]">
                      {t('crops.cropDuration')}
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-[#172B1F]">
                      {crop.crop_duration_days} {t('common.days')}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </div>

          <div className="border-t border-[#E5EDE5] bg-[#F8FAF7] p-6 sm:p-8">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#166534]">
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="text-lg font-bold text-[#172B1F]">{t('crops.nextSeasonHeading')}</h2>
            </div>

            {crop.ideal_next_crop && crop.ideal_next_crop.status !== 'Unavailable' ? (
              <div className="mt-3 space-y-2">
                <p className="text-sm text-[#172B1F]">
                  {t('crops.suggestedFollowUp')}{' '}
                  <strong className="text-[#166534]">
                    {pickLocalized(
                      lang,
                      crop.ideal_next_crop.crop_name,
                      crop.ideal_next_crop.crop_name_kn
                    )}{' '}
                    (
                    {pickLocalized(
                      lang,
                      crop.ideal_next_crop.season,
                      crop.ideal_next_crop.season_kn
                    )}
                    )
                  </strong>{' '}
                  <span className="ml-1 rounded-md border border-[#F59E0B]/40 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-900">
                    {t(`recommendations.rotationStatuses.${crop.ideal_next_crop.status}`)}
                  </span>
                </p>
                <p className="text-sm text-[#647067]">
                  {pickLocalized(lang, crop.ideal_next_crop.reason, crop.ideal_next_crop.reason_kn)}
                </p>
                {crop.ideal_next_crop.agronomic_note && (
                  <p className="text-sm text-[#647067]">
                    {pickLocalized(
                      lang,
                      crop.ideal_next_crop.agronomic_note,
                      crop.ideal_next_crop.agronomic_note_kn
                    )}
                  </p>
                )}
                {crop.ideal_next_crop.crop_id && (
                  <Link
                    to={`/crops/${crop.ideal_next_crop.crop_id}`}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#166534] hover:underline"
                  >
                    {t('crops.exploreCrop', {
                      crop: pickLocalized(
                        lang,
                        crop.ideal_next_crop.crop_name,
                        crop.ideal_next_crop.crop_name_kn
                      ),
                    })}
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                )}
              </div>
            ) : (
              <p className="mt-2 text-sm text-[#647067]">
                {crop.ideal_next_crop
                  ? pickLocalized(lang, crop.ideal_next_crop.reason, crop.ideal_next_crop.reason_kn)
                  : t('common.noDataAvailable')}
              </p>
            )}
          </div>
        </article>
      )}
    </div>
  );
}
