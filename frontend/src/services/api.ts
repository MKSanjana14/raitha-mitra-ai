import type {
  CropDetail,
  CropSummary,
  District,
  DistrictCropRecord,
  DistrictOverview,
  DistrictRankings,
  DistrictStatistics,
  RankMetric,
  RecommendationRequest,
  RecommendationResponse,
  RotationSuggestion,
  Season,
  SoilType,
  WaterAvailability,
} from '../types/crop';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'http://localhost:8000/api';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const body = (await response.json()) as { detail?: string | Array<{ msg?: string }> };
      if (typeof body.detail === 'string') {
        message = body.detail;
      } else if (Array.isArray(body.detail) && body.detail[0]?.msg) {
        message = body.detail[0].msg;
      }
    } catch {
      // Keep default status message when body is not JSON
    }
    throw new ApiError(message, response.status);
  }

  return (await response.json()) as T;
}

export function fetchSoilTypes(): Promise<SoilType[]> {
  return request<SoilType[]>('/soil-types');
}

export function fetchSeasons(): Promise<Season[]> {
  return request<Season[]>('/seasons');
}

export function fetchDistricts(state = 'Karnataka'): Promise<District[]> {
  const query = new URLSearchParams({ state }).toString();
  return request<District[]>(`/districts?${query}`);
}

export function fetchDistrictOverview(
  districtId: number,
  params?: { season_id?: number; year?: number }
): Promise<DistrictOverview> {
  const search = new URLSearchParams();
  if (params?.season_id) search.set('season_id', String(params.season_id));
  if (params?.year) search.set('year', String(params.year));
  const query = search.toString();
  return request<DistrictOverview>(
    `/districts/${districtId}/overview${query ? `?${query}` : ''}`
  );
}

export function fetchDistrictCrops(
  districtId: number,
  params?: { season_id?: number; year?: number; category?: string }
): Promise<DistrictCropRecord[]> {
  const search = new URLSearchParams();
  if (params?.season_id) search.set('season_id', String(params.season_id));
  if (params?.year) search.set('year', String(params.year));
  if (params?.category) search.set('category', params.category);
  const query = search.toString();
  return request<DistrictCropRecord[]>(
    `/districts/${districtId}/crops${query ? `?${query}` : ''}`
  );
}

export function fetchDistrictStatistics(
  districtId: number,
  params?: { season_id?: number; year?: number }
): Promise<DistrictStatistics> {
  const search = new URLSearchParams();
  if (params?.season_id) search.set('season_id', String(params.season_id));
  if (params?.year) search.set('year', String(params.year));
  const query = search.toString();
  return request<DistrictStatistics>(
    `/districts/${districtId}/statistics${query ? `?${query}` : ''}`
  );
}

export function fetchDistrictRankings(
  districtId: number,
  rankBy: RankMetric,
  params?: { season_id?: number; year?: number }
): Promise<DistrictRankings> {
  const search = new URLSearchParams({ rank_by: rankBy });
  if (params?.season_id) search.set('season_id', String(params.season_id));
  if (params?.year) search.set('year', String(params.year));
  return request<DistrictRankings>(`/districts/${districtId}/rankings?${search.toString()}`);
}

export function fetchCrops(): Promise<CropSummary[]> {
  return request<CropSummary[]>('/crops');
}

export function fetchCropById(cropId: number): Promise<CropDetail> {
  return request<CropDetail>(`/crops/${cropId}`);
}

export function fetchCropRotation(
  cropId: number,
  params?: {
    soil_type_id?: number;
    next_season_id?: number;
    next_rainfall?: number;
    next_water_availability?: WaterAvailability;
  }
): Promise<RotationSuggestion> {
  const search = new URLSearchParams();
  if (params?.soil_type_id) search.set('soil_type_id', String(params.soil_type_id));
  if (params?.next_season_id) search.set('next_season_id', String(params.next_season_id));
  if (params?.next_rainfall !== undefined) search.set('next_rainfall', String(params.next_rainfall));
  if (params?.next_water_availability) {
    search.set('next_water_availability', params.next_water_availability);
  }
  const query = search.toString();
  return request<RotationSuggestion>(`/crops/${cropId}/rotation${query ? `?${query}` : ''}`);
}

export function postRecommendation(
  payload: RecommendationRequest
): Promise<RecommendationResponse> {
  return request<RecommendationResponse>('/recommend', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
