import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, MapPin, Sprout } from 'lucide-react';
import { CropCard } from '../components/CropCard';
import { RotationCard } from '../components/RotationCard';
import { pickLocalized } from '../i18n';
import type { RecommendationRequest, RecommendationResponse } from '../types/crop';
import { LAST_RESULT_STORAGE_KEY } from './RecommendationPage';

interface ResultsLocationState {
  result?: RecommendationResponse;
  request?: RecommendationRequest;
}

type SortMode = 'suitability' | 'local' | 'water' | 'duration';

const WATER_ORDER = { Low: 1, Medium: 2, High: 3 };

function readStoredResult(): ResultsLocationState | null {
  try {
    const raw = sessionStorage.getItem(LAST_RESULT_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ResultsLocationState;
  } catch {
    return null;
  }
}

export function ResultsPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const location = useLocation();
  const state = (location.state as ResultsLocationState | null) ?? readStoredResult();
  const result = state?.result;

  const [sortBy, setSortBy] = useState<SortMode>('suitability');
  const [compareIds, setCompareIds] = useState<number[]>([]);

  const sortedRecommendations = useMemo(() => {
    if (!result) return [];
    const list = [...result.recommendations];
    if (sortBy === 'local') {
      list.sort((a, b) => {
        const aLocal = a.local_area_hectares ?? -1;
        const bLocal = b.local_area_hectares ?? -1;
        if (bLocal !== aLocal) return bLocal - aLocal;
        return b.suitability_score - a.suitability_score;
      });
    } else if (sortBy === 'water') {
      list.sort(
        (a, b) =>
          WATER_ORDER[a.water_requirement] - WATER_ORDER[b.water_requirement] ||
          b.suitability_score - a.suitability_score
      );
    } else if (sortBy === 'duration') {
      list.sort(
        (a, b) => a.crop_duration_days - b.crop_duration_days || b.suitability_score - a.suitability_score
      );
    } else {
      list.sort((a, b) => b.suitability_score - a.suitability_score);
    }
    return list;
  }, [result, sortBy]);

  if (!result) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 text-center sm:px-6">
        <div className="rounded-2xl border border-[#E5EDE5] bg-white p-8 shadow-xs">
          <h1 className="page-heading font-bold text-[#172B1F]">
            {t('recommendations.noResultsYetTitle')}
          </h1>
          <p className="mt-3 text-base text-[#647067]">{t('recommendations.noResultsYetBody')}</p>
          <Link
            to="/recommend"
            className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#166534] px-6 py-3 text-sm font-semibold text-white hover:bg-[#14532D] sm:text-base"
          >
            <Sprout className="h-4 w-4 shrink-0" aria-hidden="true" />
            {t('recommendations.goToForm')}
          </Link>
        </div>
      </div>
    );
  }

  const topCrop = result.recommendations[0];
  const comparedCrops = result.recommendations.filter((c) => compareIds.includes(c.crop_id));

  const toggleCompare = (cropId: number) => {
    setCompareIds((prev) => {
      if (prev.includes(cropId)) return prev.filter((id) => id !== cropId);
      if (prev.length >= 3) return [...prev.slice(1), cropId];
      return [...prev, cropId];
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5EDE5] bg-white p-6 shadow-xs">
        <div>
          {result.district && (
            <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-lg border border-[#22C55E]/30 bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#166534]">
              <MapPin className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
              {t('recommendations.districtContextBadge', {
                district: pickLocalized(
                  lang,
                  result.district.district_name,
                  result.district.district_name_kn
                ),
              })}
            </span>
          )}
          <h1 className="page-heading font-bold text-[#172B1F]">
            {t('recommendations.resultsTitle')}
          </h1>
          <p className="mt-1.5 text-sm text-[#647067]">
            {t('recommendations.methodology', {
              soil: result.scoring_methodology.soil,
              season: result.scoring_methodology.season,
              rainfall: result.scoring_methodology.rainfall,
              water: result.scoring_methodology.water,
            })}
          </p>
        </div>

        <Link
          to="/recommend"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E5EDE5] bg-[#F8FAF7] px-4 py-2.5 text-sm font-semibold text-[#172B1F] transition-colors hover:border-[#166534]/40 hover:bg-[#DCFCE7]/50"
        >
          <ArrowLeft className="h-4 w-4 shrink-0 text-[#166534]" aria-hidden="true" />
          {t('recommendations.adjustConditions')}
        </Link>
      </div>

      {result.recommendations.length === 0 ? (
        <div
          role="status"
          className="rounded-2xl border border-[#E5EDE5] bg-white p-8 text-center shadow-xs"
        >
          <h2 className="text-xl font-bold text-[#172B1F]">{t('recommendations.noMatchTitle')}</h2>
          <p className="mx-auto mt-2 max-w-xl text-base text-[#647067]">
            {pickLocalized(lang, result.message, result.message_kn)}
          </p>
          <Link
            to="/recommend"
            className="mt-6 inline-flex min-h-[48px] items-center rounded-xl bg-[#166534] px-5 py-3 text-sm font-semibold text-white hover:bg-[#14532D]"
          >
            {t('recommendations.reviewInputs')}
          </Link>
        </div>
      ) : (
        <div className="space-y-10">
          {topCrop && <RotationCard currentCrop={topCrop} rotation={result.rotation_suggestion} />}

          {/* Side-by-Side Comparison Panel */}
          {comparedCrops.length >= 2 && (
            <section
              aria-labelledby="compare-heading"
              className="rounded-2xl border border-[#22C55E]/40 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 id="compare-heading" className="text-lg font-bold text-[#172B1F]">
                  {t('recommendations.comparePanelTitle', { count: comparedCrops.length })}
                </h2>
                <button
                  type="button"
                  onClick={() => setCompareIds([])}
                  className="rounded-lg border border-[#E5EDE5] bg-[#F8FAF7] px-3 py-1.5 text-xs font-semibold text-[#172B1F] hover:bg-[#DCFCE7]/50"
                >
                  {t('recommendations.clearCompare')}
                </button>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse rounded-xl bg-white text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5EDE5] bg-[#F8FAF7] text-[#172B1F]">
                      <th scope="col" className="px-3 py-2.5 font-bold">
                        {t('recommendations.scoreLabel')}
                      </th>
                      {comparedCrops.map((c) => (
                        <th key={c.crop_id} scope="col" className="px-3 py-2.5 font-bold">
                          {pickLocalized(lang, c.crop_name, c.crop_name_kn)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EDE5]">
                    <tr>
                      <th scope="row" className="px-3 py-2.5 font-semibold text-[#647067]">
                        {t('recommendations.scoreLabel')}
                      </th>
                      {comparedCrops.map((c) => (
                        <td key={c.crop_id} className="px-3 py-2.5 font-bold text-[#166534]">
                          {c.suitability_score}/100
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th scope="row" className="px-3 py-2.5 font-semibold text-[#647067]">
                        {t('recommendations.waterNeed')}
                      </th>
                      {comparedCrops.map((c) => (
                        <td key={c.crop_id} className="px-3 py-2.5 text-[#172B1F]">
                          {t(`common.waterLevels.${c.water_requirement}`)}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th scope="row" className="px-3 py-2.5 font-semibold text-[#647067]">
                        {t('recommendations.duration')}
                      </th>
                      {comparedCrops.map((c) => (
                        <td key={c.crop_id} className="px-3 py-2.5 text-[#172B1F]">
                          {c.crop_duration_days} {t('common.days')}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Ranked Crop Cards */}
          <section aria-labelledby="all-recommendations-heading">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2
                id="all-recommendations-heading"
                className="text-xl font-bold text-[#172B1F]"
              >
                {t('recommendations.eligibleCropsHeading', {
                  count: sortedRecommendations.length,
                })}
              </h2>

              <div className="flex items-center gap-2">
                <label htmlFor="sort-select" className="text-xs font-semibold text-[#647067]">
                  {t('recommendations.sortLabel')}:
                </label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortMode)}
                  className="min-h-[40px] rounded-xl border border-[#E5EDE5] bg-white px-3 py-1.5 text-sm font-medium text-[#172B1F]"
                >
                  <option value="suitability">{t('recommendations.sortOptions.suitability')}</option>
                  <option value="local">{t('recommendations.sortOptions.local')}</option>
                  <option value="water">{t('recommendations.sortOptions.water')}</option>
                  <option value="duration">{t('recommendations.sortOptions.duration')}</option>
                </select>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {sortedRecommendations.map((crop) => (
                <CropCard
                  key={crop.crop_id}
                  crop={crop}
                  isTopPick={crop.crop_id === topCrop.crop_id}
                  isCompared={compareIds.includes(crop.crop_id)}
                  onToggleCompare={toggleCompare}
                />
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
