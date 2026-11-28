import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { ErrorMessage } from '../components/ErrorMessage';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { RecommendationForm } from '../components/RecommendationForm';
import {
  fetchDistricts,
  fetchSeasons,
  fetchSoilTypes,
  postRecommendation,
} from '../services/api';
import type { District, RecommendationRequest, Season, SoilType } from '../types/crop';

export const LAST_RESULT_STORAGE_KEY = 'raitha_mitra_last_result';

export function RecommendationPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [districts, setDistricts] = useState<District[]>([]);
  const [soilTypes, setSoilTypes] = useState<SoilType[]>([]);
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadOptions = useCallback(async () => {
    setIsLoadingOptions(true);
    setLoadError(null);
    try {
      const [districtsData, soilsData, seasonsData] = await Promise.all([
        fetchDistricts('Karnataka'),
        fetchSoilTypes(),
        fetchSeasons(),
      ]);
      setDistricts(districtsData);
      setSoilTypes(soilsData);
      setSeasons(seasonsData);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : t('errors.unableToLoadOptions');
      setLoadError(message);
    } finally {
      setIsLoadingOptions(false);
    }
  }, [t]);

  useEffect(() => {
    void loadOptions();
  }, [loadOptions]);

  const handleSubmit = async (payload: RecommendationRequest) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const result = await postRecommendation(payload);
      sessionStorage.setItem(
        LAST_RESULT_STORAGE_KEY,
        JSON.stringify({ result, request: payload })
      );
      navigate('/results', { state: { result, request: payload } });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : t('errors.recommendationFailed');
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 space-y-2 text-center sm:text-left">
        <h1 className="page-heading font-bold text-[#172B1F]">{t('forms.pageTitle')}</h1>
        <p className="text-base text-[#647067]">{t('forms.pageSubtitle')}</p>
      </div>

      {isLoadingOptions && <LoadingSpinner label={t('forms.loadingOptions')} />}

      {!isLoadingOptions && loadError && (
        <ErrorMessage
          title={t('errors.unableToLoadOptions')}
          message={loadError}
          onRetry={() => void loadOptions()}
        />
      )}

      {!isLoadingOptions && !loadError && (
        <div className="space-y-6">
          {submitError && (
            <ErrorMessage title={t('errors.recommendationFailed')} message={submitError} />
          )}
          <RecommendationForm
            districts={districts}
            soilTypes={soilTypes}
            seasons={seasons}
            isSubmitting={isSubmitting}
            onSubmit={(payload) => void handleSubmit(payload)}
          />
        </div>
      )}
    </div>
  );
}
