import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { RotateCcw, Search } from 'lucide-react';
import { pickLocalized } from '../i18n';
import type {
  District,
  RecommendationRequest,
  Season,
  SoilType,
  WaterAvailability,
} from '../types/crop';

interface RecommendationFormProps {
  districts: District[];
  soilTypes: SoilType[];
  seasons: Season[];
  isSubmitting: boolean;
  onSubmit: (payload: RecommendationRequest) => void;
}

interface FormErrors {
  soilTypeId?: string;
  seasonId?: string;
  rainfall?: string;
  waterAvailability?: string;
  nextRainfall?: string;
}

const inputBaseClass =
  'mt-2 min-h-[48px] w-full rounded-xl border border-[#D1DDD3] bg-[#F8FAF7]/60 px-3.5 py-2.5 text-[#172B1F] transition-colors focus:border-[#166534] focus:bg-white';

export function RecommendationForm({
  districts,
  soilTypes,
  seasons,
  isSubmitting,
  onSubmit,
}: RecommendationFormProps) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;

  const [districtId, setDistrictId] = useState('');
  const [soilTypeId, setSoilTypeId] = useState('');
  const [seasonId, setSeasonId] = useState('');
  const [rainfall, setRainfall] = useState('');
  const [waterAvailability, setWaterAvailability] = useState<'' | WaterAvailability>('');

  const [showNextSeason, setShowNextSeason] = useState(false);
  const [nextSeasonId, setNextSeasonId] = useState('');
  const [nextRainfall, setNextRainfall] = useState('');
  const [nextWaterAvailability, setNextWaterAvailability] = useState<'' | WaterAvailability>('');

  const [errors, setErrors] = useState<FormErrors>({});

  const validateField = (field: keyof FormErrors, value: string): string | undefined => {
    switch (field) {
      case 'soilTypeId':
        return value ? undefined : t('forms.validation.soilRequired');
      case 'seasonId':
        return value ? undefined : t('forms.validation.seasonRequired');
      case 'rainfall': {
        if (value.trim() === '') return t('forms.validation.rainfallRequired');
        const num = Number(value);
        if (Number.isNaN(num) || num < 0 || num > 10000) {
          return t('forms.validation.rainfallRange');
        }
        return undefined;
      }
      case 'waterAvailability':
        return value ? undefined : t('forms.validation.waterRequired');
      case 'nextRainfall': {
        if (!showNextSeason || value.trim() === '') return undefined;
        const num = Number(value);
        if (Number.isNaN(num) || num < 0 || num > 10000) {
          return t('forms.validation.nextRainfallRange');
        }
        return undefined;
      }
      default:
        return undefined;
    }
  };

  const handleBlur = (field: keyof FormErrors, value: string) => {
    const message = validateField(field, value);
    setErrors((prev) => ({ ...prev, [field]: message }));
  };

  const handleReset = () => {
    setDistrictId('');
    setSoilTypeId('');
    setSeasonId('');
    setRainfall('');
    setWaterAvailability('');
    setShowNextSeason(false);
    setNextSeasonId('');
    setNextRainfall('');
    setNextWaterAvailability('');
    setErrors({});
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const nextErrors: FormErrors = {
      soilTypeId: validateField('soilTypeId', soilTypeId),
      seasonId: validateField('seasonId', seasonId),
      rainfall: validateField('rainfall', rainfall),
      waterAvailability: validateField('waterAvailability', waterAvailability),
      nextRainfall: validateField('nextRainfall', nextRainfall),
    };

    setErrors(nextErrors);

    const firstInvalidKey = (Object.keys(nextErrors) as Array<keyof FormErrors>).find(
      (key) => nextErrors[key] !== undefined
    );

    if (firstInvalidKey) {
      const idMap: Record<keyof FormErrors, string> = {
        soilTypeId: 'soil-type-select',
        seasonId: 'season-select',
        rainfall: 'rainfall-input',
        waterAvailability: 'water-select',
        nextRainfall: 'next-rainfall-input',
      };
      document.getElementById(idMap[firstInvalidKey])?.focus();
      return;
    }

    const payload: RecommendationRequest = {
      soil_type_id: Number(soilTypeId),
      season_id: Number(seasonId),
      rainfall: Number(rainfall),
      water_availability: waterAvailability as WaterAvailability,
    };

    if (districtId) {
      payload.district_id = Number(districtId);
    }

    if (showNextSeason && nextSeasonId && nextRainfall !== '' && nextWaterAvailability) {
      payload.next_season_id = Number(nextSeasonId);
      payload.next_rainfall = Number(nextRainfall);
      payload.next_water_availability = nextWaterAvailability;
    }

    onSubmit(payload);
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="recommendation-form-heading"
      className="rounded-2xl border border-[#E5EDE5] bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="border-b border-[#E5EDE5] pb-4">
        <h2 id="recommendation-form-heading" className="text-lg font-bold text-[#172B1F] sm:text-xl">
          {t('forms.formHeading')}
        </h2>
        <p className="mt-1 text-xs text-[#647067] sm:text-sm">{t('forms.requiredNote')}</p>
      </div>

      <div className="mt-6 space-y-5">
        {/* Karnataka District */}
        <div>
          <label htmlFor="district-select" className="block text-sm font-semibold text-[#172B1F]">
            {t('forms.districtLabel')}
          </label>
          <p id="district-help" className="mt-0.5 text-xs text-[#647067]">
            {t('forms.districtHelp')}
          </p>
          <select
            id="district-select"
            name="district_id"
            value={districtId}
            aria-describedby="district-help"
            onChange={(e) => setDistrictId(e.target.value)}
            className={inputBaseClass}
          >
            <option value="">{t('forms.districtPlaceholder')}</option>
            {districts.map((dist) => (
              <option key={dist.id} value={dist.id}>
                {pickLocalized(lang, dist.district_name, dist.district_name_kn)}
              </option>
            ))}
          </select>
        </div>

        {/* Soil Type */}
        <div>
          <label htmlFor="soil-type-select" className="block text-sm font-semibold text-[#172B1F]">
            {t('forms.soilLabel')} <span className="text-[#DC2626]" aria-hidden="true">*</span>
          </label>
          <p id="soil-type-help" className="mt-0.5 text-xs text-[#647067]">
            {t('forms.soilHelp')}
          </p>
          <select
            id="soil-type-select"
            name="soil_type_id"
            required
            value={soilTypeId}
            aria-describedby={errors.soilTypeId ? 'soil-type-help soil-type-error' : 'soil-type-help'}
            aria-invalid={Boolean(errors.soilTypeId)}
            onChange={(e) => {
              setSoilTypeId(e.target.value);
              if (errors.soilTypeId) setErrors((prev) => ({ ...prev, soilTypeId: undefined }));
            }}
            onBlur={(e) => handleBlur('soilTypeId', e.target.value)}
            className={`${inputBaseClass} ${errors.soilTypeId ? 'border-[#DC2626]' : ''}`}
          >
            <option value="">{t('forms.soilPlaceholder')}</option>
            {soilTypes.map((soil) => (
              <option key={soil.id} value={soil.id}>
                {pickLocalized(lang, soil.soil_name, soil.name_kn)}
              </option>
            ))}
          </select>
          {errors.soilTypeId && (
            <p id="soil-type-error" role="alert" className="mt-1.5 text-xs font-medium text-[#DC2626]">
              {errors.soilTypeId}
            </p>
          )}
        </div>

        {/* Current Season */}
        <div>
          <label htmlFor="season-select" className="block text-sm font-semibold text-[#172B1F]">
            {t('forms.seasonLabel')} <span className="text-[#DC2626]" aria-hidden="true">*</span>
          </label>
          <p id="season-help" className="mt-0.5 text-xs text-[#647067]">
            {t('forms.seasonHelp')}
          </p>
          <select
            id="season-select"
            name="season_id"
            required
            value={seasonId}
            aria-describedby={errors.seasonId ? 'season-help season-error' : 'season-help'}
            aria-invalid={Boolean(errors.seasonId)}
            onChange={(e) => {
              setSeasonId(e.target.value);
              if (errors.seasonId) setErrors((prev) => ({ ...prev, seasonId: undefined }));
            }}
            onBlur={(e) => handleBlur('seasonId', e.target.value)}
            className={`${inputBaseClass} ${errors.seasonId ? 'border-[#DC2626]' : ''}`}
          >
            <option value="">{t('forms.seasonPlaceholder')}</option>
            {seasons.map((season) => (
              <option key={season.id} value={season.id}>
                {pickLocalized(lang, season.season_name, season.name_kn)}
              </option>
            ))}
          </select>
          {errors.seasonId && (
            <p id="season-error" role="alert" className="mt-1.5 text-xs font-medium text-[#DC2626]">
              {errors.seasonId}
            </p>
          )}
        </div>

        {/* Expected Rainfall */}
        <div>
          <label htmlFor="rainfall-input" className="block text-sm font-semibold text-[#172B1F]">
            {t('forms.rainfallLabel')} <span className="text-[#DC2626]" aria-hidden="true">*</span>
          </label>
          <p id="rainfall-help" className="mt-0.5 text-xs text-[#647067]">
            {t('forms.rainfallHelp')}
          </p>
          <input
            id="rainfall-input"
            name="rainfall"
            type="number"
            inputMode="decimal"
            min={0}
            max={10000}
            step="any"
            required
            placeholder={t('forms.rainfallPlaceholder')}
            value={rainfall}
            aria-describedby={errors.rainfall ? 'rainfall-help rainfall-error' : 'rainfall-help'}
            aria-invalid={Boolean(errors.rainfall)}
            onChange={(e) => {
              setRainfall(e.target.value);
              if (errors.rainfall) setErrors((prev) => ({ ...prev, rainfall: undefined }));
            }}
            onBlur={(e) => handleBlur('rainfall', e.target.value)}
            className={`${inputBaseClass} ${errors.rainfall ? 'border-[#DC2626]' : ''}`}
          />
          {errors.rainfall && (
            <p id="rainfall-error" role="alert" className="mt-1.5 text-xs font-medium text-[#DC2626]">
              {errors.rainfall}
            </p>
          )}
        </div>

        {/* Water Availability */}
        <div>
          <label htmlFor="water-select" className="block text-sm font-semibold text-[#172B1F]">
            {t('forms.waterLabel')} <span className="text-[#DC2626]" aria-hidden="true">*</span>
          </label>
          <p id="water-help" className="mt-0.5 text-xs text-[#647067]">
            {t('forms.waterHelp')}
          </p>
          <select
            id="water-select"
            name="water_availability"
            required
            value={waterAvailability}
            aria-describedby={errors.waterAvailability ? 'water-help water-error' : 'water-help'}
            aria-invalid={Boolean(errors.waterAvailability)}
            onChange={(e) => {
              setWaterAvailability(e.target.value as '' | WaterAvailability);
              if (errors.waterAvailability) {
                setErrors((prev) => ({ ...prev, waterAvailability: undefined }));
              }
            }}
            onBlur={(e) => handleBlur('waterAvailability', e.target.value)}
            className={`${inputBaseClass} ${errors.waterAvailability ? 'border-[#DC2626]' : ''}`}
          >
            <option value="">{t('forms.waterPlaceholder')}</option>
            <option value="Low">{t('common.waterLevels.Low')}</option>
            <option value="Medium">{t('common.waterLevels.Medium')}</option>
            <option value="High">{t('common.waterLevels.High')}</option>
          </select>
          {errors.waterAvailability && (
            <p id="water-error" role="alert" className="mt-1.5 text-xs font-medium text-[#DC2626]">
              {errors.waterAvailability}
            </p>
          )}
        </div>

        {/* Optional Next-Season Conditions */}
        <div className="rounded-xl border border-[#E5EDE5] bg-[#F8FAF7] p-4">
          <button
            type="button"
            aria-expanded={showNextSeason}
            aria-controls="next-season-fields"
            onClick={() => setShowNextSeason((prev) => !prev)}
            className="flex min-h-[40px] w-full items-center justify-between gap-2 text-left text-sm font-semibold text-[#166534]"
          >
            <span>{t('forms.nextSeasonToggle')}</span>
            <span className="shrink-0 rounded-lg border border-[#E5EDE5] bg-white px-2.5 py-1 text-xs font-semibold text-[#172B1F]">
              {showNextSeason ? t('forms.hide') : t('forms.add')}
            </span>
          </button>

          {showNextSeason && (
            <div id="next-season-fields" className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="next-season-select"
                  className="block text-xs font-semibold text-[#172B1F]"
                >
                  {t('forms.nextSeasonLabel')}
                </label>
                <select
                  id="next-season-select"
                  value={nextSeasonId}
                  onChange={(e) => setNextSeasonId(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D1DDD3] bg-white px-3 py-2 text-sm text-[#172B1F]"
                >
                  <option value="">{t('forms.selectOption')}</option>
                  {seasons.map((season) => (
                    <option key={season.id} value={season.id}>
                      {pickLocalized(lang, season.season_name, season.name_kn)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="next-rainfall-input"
                  className="block text-xs font-semibold text-[#172B1F]"
                >
                  {t('forms.nextRainfallLabel')}
                </label>
                <input
                  id="next-rainfall-input"
                  type="number"
                  min={0}
                  max={10000}
                  step="any"
                  placeholder="450"
                  value={nextRainfall}
                  onChange={(e) => {
                    setNextRainfall(e.target.value);
                    if (errors.nextRainfall) {
                      setErrors((prev) => ({ ...prev, nextRainfall: undefined }));
                    }
                  }}
                  onBlur={(e) => handleBlur('nextRainfall', e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D1DDD3] bg-white px-3 py-2 text-sm text-[#172B1F]"
                />
                {errors.nextRainfall && (
                  <p role="alert" className="mt-1 text-xs font-medium text-[#DC2626]">
                    {errors.nextRainfall}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="next-water-select"
                  className="block text-xs font-semibold text-[#172B1F]"
                >
                  {t('forms.nextWaterLabel')}
                </label>
                <select
                  id="next-water-select"
                  value={nextWaterAvailability}
                  onChange={(e) =>
                    setNextWaterAvailability(e.target.value as '' | WaterAvailability)
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D1DDD3] bg-white px-3 py-2 text-sm text-[#172B1F]"
                >
                  <option value="">{t('forms.selectOption')}</option>
                  <option value="Low">{t('common.waterLevels.Low')}</option>
                  <option value="Medium">{t('common.waterLevels.Medium')}</option>
                  <option value="High">{t('common.waterLevels.High')}</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#166534] px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#14532D] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none sm:text-base"
          >
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            {isSubmitting ? t('forms.submittingButton') : t('forms.submitButton')}
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={isSubmitting}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#E5EDE5] bg-white px-5 py-3 text-sm font-semibold text-[#647067] transition-colors hover:bg-[#F8FAF7] hover:text-[#172B1F] disabled:opacity-60 sm:text-base"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            {t('common.reset')}
          </button>
        </div>
      </div>
    </form>
  );
}
