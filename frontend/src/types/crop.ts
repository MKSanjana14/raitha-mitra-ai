export type WaterAvailability = 'Low' | 'Medium' | 'High';

export interface SoilType {
  id: number;
  soil_name: string;
  name_kn?: string | null;
  description: string | null;
  description_kn?: string | null;
}

export interface Season {
  id: number;
  season_name: string;
  name_kn?: string | null;
  description: string | null;
  description_kn?: string | null;
}

export interface District {
  id: number;
  district_name: string;
  district_name_kn?: string | null;
  state_name: string;
  description?: string | null;
  description_kn?: string | null;
}

export interface DistrictCropBrief {
  crop_id: number;
  crop_name: string;
  crop_name_kn?: string | null;
}

export interface DistrictOverview {
  district: District;
  recorded_crops_count: number;
  main_crops: DistrictCropBrief[];
  most_cultivated_crop: DistrictCropBrief | null;
  total_area_hectares: number | null;
  total_production_tonnes: number | null;
  available_years: number[];
  has_statistics: boolean;
  is_sample_data: boolean;
  data_sources: string[];
}

export interface DistrictCropRecord {
  id: number;
  crop_id: number;
  crop_name: string;
  crop_name_kn?: string | null;
  category?: string | null;
  category_kn?: string | null;
  image_url?: string | null;
  description?: string | null;
  description_kn?: string | null;
  season_id: number;
  season_name: string;
  season_name_kn?: string | null;
  year: number;
  area_hectares: number | null;
  production_tonnes: number | null;
  yield_kg_per_hectare: number | null;
  source?: string | null;
  is_sample_data: boolean;
}

export interface StatBarItem {
  crop_id: number;
  crop_name: string;
  crop_name_kn?: string | null;
  value: number;
  season_name?: string | null;
  season_name_kn?: string | null;
}

export interface SeasonalShareItem {
  season_id: number;
  season_name: string;
  season_name_kn?: string | null;
  crop_count: number;
  total_area_hectares: number;
}

export interface DistrictStatistics {
  district_id: number;
  district_name: string;
  district_name_kn?: string | null;
  has_data: boolean;
  selected_year: number | null;
  available_years: number[];
  area_by_crop: StatBarItem[];
  production_by_crop: StatBarItem[];
  yield_by_crop: StatBarItem[];
  seasonal_distribution: SeasonalShareItem[];
  data_source: string | null;
  is_sample_data: boolean;
}

export type RankMetric = 'area' | 'production' | 'yield';

export interface DistrictRankings {
  district_id: number;
  rank_by: RankMetric;
  items: DistrictCropRecord[];
}

export interface CropSummary {
  id: number;
  crop_name: string;
  name_kn?: string | null;
  category?: string | null;
  category_kn?: string | null;
  season_id: number;
  season_name: string;
  season_name_kn?: string | null;
  min_rainfall: number;
  max_rainfall: number;
  water_requirement: WaterAvailability;
  crop_duration_days: number;
  ideal_next_crop_id: number | null;
  description: string | null;
  description_kn?: string | null;
  image_url: string | null;
  suitable_soils: string[];
  suitable_soils_kn?: string[];
}

export type RotationStatus = 'Confirmed' | 'Provisional' | 'Unsuitable' | 'Unavailable';

export interface RotationSuggestion {
  crop_id: number | null;
  crop_name: string | null;
  crop_name_kn?: string | null;
  season: string | null;
  season_kn?: string | null;
  image_url: string | null;
  water_requirement: WaterAvailability | null;
  crop_duration_days: number | null;
  min_rainfall: number | null;
  max_rainfall: number | null;
  suitable_soils: string[];
  status: RotationStatus;
  reason: string;
  reason_kn?: string | null;
  agronomic_note: string | null;
  agronomic_note_kn?: string | null;
  suitability_score: number | null;
}

export interface CropDetail extends CropSummary {
  ideal_next_crop: RotationSuggestion | null;
}

export interface RecommendationRequest {
  district_id?: number;
  soil_type_id: number;
  season_id: number;
  rainfall: number;
  water_availability: WaterAvailability;
  next_season_id?: number;
  next_rainfall?: number;
  next_water_availability?: WaterAvailability;
}

export type SuitabilityStatus = 'Highly Suitable' | 'Suitable' | 'Moderate';

export type LocalCultivationStatus =
  | 'Locally Cultivated'
  | 'Alternative / Diversification'
  | 'Not Recorded';

export interface CropRecommendationItem {
  crop_id: number;
  crop_name: string;
  crop_name_kn?: string | null;
  category?: string | null;
  category_kn?: string | null;
  season: string;
  season_kn?: string | null;
  suitable_soils: string[];
  suitable_soils_kn?: string[];
  min_rainfall: number;
  max_rainfall: number;
  rainfall_suitability: string;
  rainfall_suitability_kn?: string | null;
  water_requirement: WaterAvailability;
  crop_duration_days: number;
  suitability_score: number;
  suitability_status: SuitabilityStatus;
  description: string | null;
  description_kn?: string | null;
  image_url: string | null;
  local_cultivation_status?: LocalCultivationStatus;
  local_area_hectares?: number | null;
  reason_en?: string | null;
  reason_kn?: string | null;
  rotation_suggestion: RotationSuggestion | null;
}

export interface RecommendationResponse {
  district?: District | null;
  recommendations: CropRecommendationItem[];
  rotation_suggestion: RotationSuggestion | null;
  message: string | null;
  message_kn?: string | null;
  scoring_methodology: Record<string, number>;
}
