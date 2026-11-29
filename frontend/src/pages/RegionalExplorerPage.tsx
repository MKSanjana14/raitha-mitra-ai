import { useCallback, useEffect, useMemo, useState } from 'react';
// Karnataka 31-district regional explorer and bilingual UI support
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Calendar,
  Layers,
  MapPin,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import { ErrorMessage } from '../components/ErrorMessage';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { pickLocalized } from '../i18n';
import {
  fetchDistrictCrops,
  fetchDistrictOverview,
  fetchDistrictRankings,
  fetchDistrictStatistics,
  fetchDistricts,
  fetchSeasons,
} from '../services/api';
import type {
  District,
  DistrictCropRecord,
  DistrictOverview,
  DistrictRankings,
  DistrictStatistics,
  RankMetric,
  Season,
  StatBarItem,
} from '../types/crop';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80';

function StatBarChart({
  title,
  items,
  unit,
  lang,
}: {
  title: string;
  items: StatBarItem[];
  unit: string;
  lang: string;
}) {
  if (items.length === 0) return null;
  const maxVal = Math.max(...items.map((item) => item.value), 1);

  return (
    <div className="rounded-2xl border border-[#E5EDE5] bg-white p-5 shadow-xs">
      <h3 className="text-sm font-bold text-[#172B1F] sm:text-base">{title}</h3>
      <ul className="mt-4 space-y-3">
        {items.slice(0, 6).map((item) => {
          const widthPct = Math.max((item.value / maxVal) * 100, 4);
          const label = pickLocalized(lang, item.crop_name, item.crop_name_kn);
          return (
            <li key={`${item.crop_id}-${item.season_name ?? ''}`} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#172B1F]">
                <span className="font-semibold">{label}</span>
                <span className="text-[#647067]">
                  {item.value.toLocaleString()} {unit}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#DCFCE7]">
                <div
                  className="h-full rounded-full bg-[#166534] transition-all duration-300"
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function RegionalExplorerPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;

  const [districts, setDistricts] = useState<District[]>([]);
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [selectedDistrictId, setSelectedDistrictId] = useState<number | null>(null);
  const [selectedSeasonId, setSelectedSeasonId] = useState<string>('');
  const [selectedYear, setSelectedYear] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [rankBy, setRankBy] = useState<RankMetric>('area');

  const [overview, setOverview] = useState<DistrictOverview | null>(null);
  const [crops, setCrops] = useState<DistrictCropRecord[]>([]);
  const [statistics, setStatistics] = useState<DistrictStatistics | null>(null);
  const [rankings, setRankings] = useState<DistrictRankings | null>(null);

  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isDistrictLoading, setIsDistrictLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadLookups = useCallback(async () => {
    setIsInitialLoading(true);
    setError(null);
    try {
      const [distList, seasonList] = await Promise.all([fetchDistricts('Karnataka'), fetchSeasons()]);
      setDistricts(distList);
      setSeasons(seasonList);
      if (distList.length > 0) {
        const defaultDist =
          distList.find((d) => d.district_name === 'Dharwad') ?? distList[0];
        setSelectedDistrictId(defaultDist.id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.unableToLoad'));
    } finally {
      setIsInitialLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void loadLookups();
  }, [loadLookups]);

  const loadDistrictData = useCallback(async () => {
    if (!selectedDistrictId) return;
    setIsDistrictLoading(true);
    setError(null);
    const params = {
      season_id: selectedSeasonId ? Number(selectedSeasonId) : undefined,
      year: selectedYear ? Number(selectedYear) : undefined,
    };

    try {
      const [ov, cropList, stats, rankData] = await Promise.all([
        fetchDistrictOverview(selectedDistrictId, params),
        fetchDistrictCrops(selectedDistrictId, {
          ...params,
          category: selectedCategory || undefined,
        }),
        fetchDistrictStatistics(selectedDistrictId, params),
        fetchDistrictRankings(selectedDistrictId, rankBy, params),
      ]);
      setOverview(ov);
      setCrops(cropList);
      setStatistics(stats);
      setRankings(rankData);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.unableToLoad'));
    } finally {
      setIsDistrictLoading(false);
    }
  }, [selectedDistrictId, selectedSeasonId, selectedYear, selectedCategory, rankBy, t]);

  useEffect(() => {
    void loadDistrictData();
  }, [loadDistrictData]);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of crops) {
      if (c.category) {
        map.set(c.category, pickLocalized(lang, c.category, c.category_kn));
      }
    }
    return Array.from(map.entries());
  }, [crops, lang]);

  const selectedDistrict = districts.find((d) => d.id === selectedDistrictId) ?? null;
  const selectedDistrictLabel = selectedDistrict
    ? pickLocalized(lang, selectedDistrict.district_name, selectedDistrict.district_name_kn)
    : '';

  const selectClass =
    'mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D1DDD3] bg-[#F8FAF7]/70 px-3 py-2 text-sm text-[#172B1F] transition-colors focus:border-[#166534] focus:bg-white';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
      {/* Page Header & Controls */}
      <header className="rounded-2xl border border-[#E5EDE5] bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#22C55E]/30 bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#166534]">
              <MapPin className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
              {t('regionalExplorer.stateLabel')}
            </span>
            <h1 className="page-heading mt-3 font-bold text-[#172B1F]">
              {t('regionalExplorer.title')}
            </h1>
            <p className="mt-1 text-base text-[#647067]">{t('regionalExplorer.subtitle')}</p>
          </div>
        </div>

        {!isInitialLoading && districts.length > 0 && (
          <div className="mt-6 grid gap-4 border-t border-[#E5EDE5] pt-6 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="explorer-district-select"
                className="block text-xs font-semibold text-[#172B1F]"
              >
                {t('regionalExplorer.selectDistrict')}
              </label>
              <select
                id="explorer-district-select"
                value={selectedDistrictId ?? ''}
                onChange={(e) => {
                  setSelectedDistrictId(Number(e.target.value));
                  setSelectedYear('');
                  setSelectedCategory('');
                }}
                className={selectClass}
              >
                {districts.map((dist) => (
                  <option key={dist.id} value={dist.id}>
                    {pickLocalized(lang, dist.district_name, dist.district_name_kn)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="explorer-season-filter"
                className="block text-xs font-semibold text-[#172B1F]"
              >
                {t('regionalExplorer.seasonFilter')}
              </label>
              <select
                id="explorer-season-filter"
                value={selectedSeasonId}
                onChange={(e) => setSelectedSeasonId(e.target.value)}
                className={selectClass}
              >
                <option value="">{t('regionalExplorer.allSeasons')}</option>
                {seasons.map((s) => (
                  <option key={s.id} value={s.id}>
                    {pickLocalized(lang, s.season_name, s.name_kn)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="explorer-year-filter"
                className="block text-xs font-semibold text-[#172B1F]"
              >
                {t('regionalExplorer.yearFilter')}
              </label>
              <select
                id="explorer-year-filter"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className={selectClass}
              >
                <option value="">{t('regionalExplorer.allYears')}</option>
                {(overview?.available_years ?? []).map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="explorer-category-filter"
                className="block text-xs font-semibold text-[#172B1F]"
              >
                {t('regionalExplorer.categoryFilter')}
              </label>
              <select
                id="explorer-category-filter"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className={selectClass}
              >
                <option value="">{t('regionalExplorer.allCategories')}</option>
                {categories.map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </header>

      {(isInitialLoading || isDistrictLoading) && (
        <div className="mt-8">
          <LoadingSpinner label={t('regionalExplorer.loadingExplorer')} />
        </div>
      )}

      {!isInitialLoading && error && (
        <div className="mt-8">
          <ErrorMessage message={error} onRetry={() => void loadDistrictData()} />
        </div>
      )}

      {!isInitialLoading && !isDistrictLoading && !error && overview && (
        <div className="mt-8 space-y-10">
          {/* District Overview */}
          <section
            aria-labelledby="district-overview-heading"
            className="rounded-2xl border border-[#E5EDE5] bg-white p-6 shadow-xs sm:p-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id="district-overview-heading" className="text-xl font-bold text-[#172B1F]">
                  {t('regionalExplorer.overviewTitle')} — {selectedDistrictLabel}
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#647067]">
                  {pickLocalized(
                    lang,
                    overview.district.description,
                    overview.district.description_kn
                  )}
                </p>
              </div>
              {overview.has_statistics && (
                <span
                  className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                    overview.is_sample_data
                      ? 'border border-[#F59E0B]/40 bg-amber-50 text-amber-900'
                      : 'bg-[#166534] text-white'
                  }`}
                >
                  {overview.is_sample_data
                    ? t('common.sampleDataBadge')
                    : t('common.verifiedDataBadge')}
                </span>
              )}
            </div>

            {overview.has_statistics ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-[#E5EDE5] bg-[#F8FAF7] p-4">
                  <p className="text-xs font-semibold text-[#647067]">
                    {t('regionalExplorer.recordedCrops')}
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#166534]">
                    {overview.recorded_crops_count}
                  </p>
                </div>

                {overview.most_cultivated_crop && (
                  <div className="rounded-xl border border-[#E5EDE5] bg-[#F8FAF7] p-4">
                    <p className="text-xs font-semibold text-[#647067]">
                      {t('regionalExplorer.mostCultivated')}
                    </p>
                    <p className="mt-1 text-lg font-extrabold text-[#172B1F]">
                      {pickLocalized(
                        lang,
                        overview.most_cultivated_crop.crop_name,
                        overview.most_cultivated_crop.crop_name_kn
                      )}
                    </p>
                  </div>
                )}

                {overview.total_area_hectares !== null && (
                  <div className="rounded-xl border border-[#E5EDE5] bg-[#F8FAF7] p-4">
                    <p className="text-xs font-semibold text-[#647067]">
                      {t('regionalExplorer.totalArea')}
                    </p>
                    <p className="mt-1 text-xl font-extrabold text-[#172B1F]">
                      {overview.total_area_hectares.toLocaleString()} {t('common.hectares')}
                    </p>
                  </div>
                )}

                {overview.total_production_tonnes !== null && (
                  <div className="rounded-xl border border-[#E5EDE5] bg-[#F8FAF7] p-4">
                    <p className="text-xs font-semibold text-[#647067]">
                      {t('regionalExplorer.totalProduction')}
                    </p>
                    <p className="mt-1 text-xl font-extrabold text-[#172B1F]">
                      {overview.total_production_tonnes.toLocaleString()} {t('common.tonnes')}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-[#E5EDE5] bg-[#F8FAF7] p-5">
                <h3 className="text-base font-bold text-[#172B1F]">
                  {t('regionalExplorer.emptyStatsTitle')}
                </h3>
                <p className="mt-1 text-sm text-[#647067]">
                  {t('regionalExplorer.emptyStatsBody')}
                </p>
              </div>
            )}

            {overview.main_crops.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[#E5EDE5] pt-4">
                <span className="text-xs font-semibold text-[#647067]">
                  {t('regionalExplorer.mainCrops')}:
                </span>
                {overview.main_crops.map((mc) => (
                  <Link
                    key={mc.crop_id}
                    to={`/crops/${mc.crop_id}`}
                    className="rounded-lg border border-[#E5EDE5] bg-[#F8FAF7] px-2.5 py-1 text-xs font-semibold text-[#166534] transition-colors hover:bg-[#DCFCE7]"
                  >
                    {pickLocalized(lang, mc.crop_name, mc.crop_name_kn)}
                  </Link>
                ))}
                {overview.available_years.length > 0 && (
                  <span className="ml-auto text-xs text-[#647067]">
                    {t('regionalExplorer.historicalPeriod')}:{' '}
                    <strong className="text-[#172B1F]">
                      {overview.available_years.join(', ')}
                    </strong>
                  </span>
                )}
              </div>
            )}
          </section>

          {/* Agricultural Statistics & Charts */}
          {statistics && statistics.has_data && (
            <section aria-labelledby="stats-heading" className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                    <BarChart3 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 id="stats-heading" className="text-xl font-bold text-[#172B1F]">
                    {t('statistics.sectionTitle')}
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#647067]">
                  {statistics.selected_year && (
                    <span>
                      {t('regionalExplorer.dataYear')}:{' '}
                      <strong className="text-[#172B1F]">{statistics.selected_year}</strong>
                    </span>
                  )}
                  {statistics.data_source && (
                    <span>
                      {t('statistics.dataSource')}:{' '}
                      <strong className="text-[#172B1F]">{statistics.data_source}</strong>
                    </span>
                  )}
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-3">
                <StatBarChart
                  title={t('statistics.areaChartTitle')}
                  items={statistics.area_by_crop}
                  unit={t('common.hectares')}
                  lang={lang}
                />
                <StatBarChart
                  title={t('statistics.productionChartTitle')}
                  items={statistics.production_by_crop}
                  unit={t('common.tonnes')}
                  lang={lang}
                />
                <StatBarChart
                  title={t('statistics.yieldChartTitle')}
                  items={statistics.yield_by_crop}
                  unit={t('common.kgPerHa')}
                  lang={lang}
                />
              </div>

              {statistics.seasonal_distribution.length > 0 && (
                <div className="rounded-2xl border border-[#E5EDE5] bg-white p-5 shadow-xs">
                  <h3 className="text-base font-bold text-[#172B1F]">
                    {t('statistics.seasonalTitle')}
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    {statistics.seasonal_distribution.map((sd) => (
                      <div
                        key={sd.season_id}
                        className="rounded-xl border border-[#E5EDE5] bg-[#F8FAF7] p-3.5"
                      >
                        <p className="text-sm font-bold text-[#166534]">
                          {pickLocalized(lang, sd.season_name, sd.season_name_kn)}
                        </p>
                        <p className="mt-1 text-xs text-[#647067]">
                          {t('statistics.cropsCount', { count: sd.crop_count })} ·{' '}
                          {sd.total_area_hectares.toLocaleString()} {t('common.hectares')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Separate Crop Rankings */}
          {rankings && rankings.items.length > 0 && (
            <section
              aria-labelledby="rankings-heading"
              className="rounded-2xl border border-[#E5EDE5] bg-white p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                    <TrendingUp className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 id="rankings-heading" className="text-xl font-bold text-[#172B1F]">
                    {t('statistics.rankingsTitle')}
                  </h2>
                </div>

                <div
                  role="tablist"
                  aria-label={t('statistics.rankingsTitle')}
                  className="flex flex-wrap gap-1.5 rounded-xl border border-[#E5EDE5] bg-[#F8FAF7] p-1"
                >
                  {(['area', 'production', 'yield'] as RankMetric[]).map((metric) => (
                    <button
                      key={metric}
                      type="button"
                      role="tab"
                      aria-selected={rankBy === metric}
                      onClick={() => setRankBy(metric)}
                      className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        rankBy === metric
                          ? 'bg-[#166534] text-white shadow-xs'
                          : 'text-[#647067] hover:bg-white hover:text-[#172B1F]'
                      }`}
                    >
                      {t(`statistics.rankTabs.${metric}`)}
                    </button>
                  ))}
                </div>
              </div>

              <ol className="mt-5 divide-y divide-[#E5EDE5]">
                {rankings.items.map((item, idx) => {
                  const metricValue =
                    rankBy === 'production'
                      ? `${item.production_tonnes?.toLocaleString() ?? '—'} ${t('common.tonnes')}`
                      : rankBy === 'yield'
                      ? `${item.yield_kg_per_hectare?.toLocaleString() ?? '—'} ${t('common.kgPerHa')}`
                      : `${item.area_hectares?.toLocaleString() ?? '—'} ${t('common.hectares')}`;
                  return (
                    <li
                      key={`${item.id}-${rankBy}`}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#DCFCE7] text-xs font-bold text-[#166534]">
                          {idx + 1}
                        </span>
                        <Link
                          to={`/crops/${item.crop_id}`}
                          className="font-semibold text-[#172B1F] hover:text-[#166534] hover:underline"
                        >
                          {pickLocalized(lang, item.crop_name, item.crop_name_kn)}
                        </Link>
                        <span className="text-xs text-[#647067]">
                          ({pickLocalized(lang, item.season_name, item.season_name_kn)}, {item.year})
                        </span>
                      </div>
                      <span className="font-bold text-[#166534]">{metricValue}</span>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}

          {/* Crops Cultivated in [District Name] */}
          <section aria-labelledby="district-crops-heading">
            <div className="mb-5 flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                <Sprout className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 id="district-crops-heading" className="text-xl font-bold text-[#172B1F]">
                {t('regionalExplorer.cropsCultivatedHeading', { district: selectedDistrictLabel })}
              </h2>
            </div>

            {crops.length === 0 ? (
              <div className="rounded-2xl border border-[#E5EDE5] bg-white p-6 text-sm text-[#647067]">
                {t('regionalExplorer.emptyStatsBody')}
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {crops.map((rec) => {
                  const cropTitle = pickLocalized(lang, rec.crop_name, rec.crop_name_kn);
                  const categoryLabel = pickLocalized(lang, rec.category, rec.category_kn);
                  const seasonLabel = pickLocalized(lang, rec.season_name, rec.season_name_kn);
                  const desc = pickLocalized(lang, rec.description, rec.description_kn);

                  return (
                    <article
                      key={rec.id}
                      className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E5EDE5] bg-white shadow-xs transition-all duration-200 hover:shadow-md"
                    >
                      <img
                        src={rec.image_url || FALLBACK_IMAGE}
                        alt={cropTitle}
                        className="aspect-[16/10] w-full object-cover"
                        loading="lazy"
                      />
                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-lg font-bold text-[#172B1F]">{cropTitle}</h3>
                            <p className="text-xs font-medium text-[#647067]">
                              {seasonLabel} · {rec.year}
                            </p>
                          </div>
                          {categoryLabel && (
                            <span className="rounded-lg border border-[#E5EDE5] bg-[#F8FAF7] px-2.5 py-0.5 text-xs font-semibold text-[#166534]">
                              {categoryLabel}
                            </span>
                          )}
                        </div>

                        {desc && (
                          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#647067]">
                            {desc}
                          </p>
                        )}

                        <dl className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#E5EDE5] pt-3.5 text-xs">
                          {rec.area_hectares !== null && (
                            <div className="flex items-start gap-1.5">
                              <Layers
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#166534]"
                                aria-hidden="true"
                              />
                              <div>
                                <dt className="font-semibold text-[#647067]">
                                  {t('regionalExplorer.cultivatedArea')}
                                </dt>
                                <dd className="font-semibold text-[#172B1F]">
                                  {rec.area_hectares.toLocaleString()} {t('common.hectares')}
                                </dd>
                              </div>
                            </div>
                          )}

                          {rec.production_tonnes !== null && (
                            <div className="flex items-start gap-1.5">
                              <BarChart3
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#166534]"
                                aria-hidden="true"
                              />
                              <div>
                                <dt className="font-semibold text-[#647067]">
                                  {t('regionalExplorer.production')}
                                </dt>
                                <dd className="font-semibold text-[#172B1F]">
                                  {rec.production_tonnes.toLocaleString()} {t('common.tonnes')}
                                </dd>
                              </div>
                            </div>
                          )}

                          {rec.yield_kg_per_hectare !== null && (
                            <div className="flex items-start gap-1.5">
                              <Calendar
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#166534]"
                                aria-hidden="true"
                              />
                              <div>
                                <dt className="font-semibold text-[#647067]">
                                  {t('regionalExplorer.yield')}
                                </dt>
                                <dd className="font-semibold text-[#172B1F]">
                                  {rec.yield_kg_per_hectare.toLocaleString()} {t('common.kgPerHa')}
                                </dd>
                              </div>
                            </div>
                          )}
                        </dl>

                        <div className="mt-auto pt-4">
                          <Link
                            to={`/crops/${rec.crop_id}`}
                            className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#E5EDE5] bg-[#F8FAF7] px-4 py-2 text-sm font-semibold text-[#166534] transition-colors hover:bg-[#DCFCE7]"
                          >
                            {t('common.viewDetails')}
                            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
