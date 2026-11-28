import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { LANGUAGE_STORAGE_KEY } from '../i18n';
import type {
  CropDetail,
  District,
  DistrictCropRecord,
  DistrictOverview,
  DistrictRankings,
  DistrictStatistics,
  RecommendationResponse,
  Season,
  SoilType,
} from '../types/crop';

const MOCK_DISTRICTS: District[] = [
  {
    id: 13,
    district_name: 'Dharwad',
    district_name_kn: 'ಧಾರವಾಡ',
    state_name: 'Karnataka',
    description: 'Transition-zone black and red soil district.',
    description_kn: 'ಕಪ್ಪು ಮತ್ತು ಕೆಂಪು ಮಣ್ಣು ಹೊಂದಿರುವ ಜಿಲ್ಲೆ.',
  },
  {
    id: 18,
    district_name: 'Kodagu',
    district_name_kn: 'ಕೊಡಗು',
    state_name: 'Karnataka',
    description: 'High-rainfall Western Ghats hill district.',
    description_kn: 'ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಹೆಚ್ಚು ಮಳೆಯ ಜಿಲ್ಲೆ.',
  },
];

const MOCK_SOILS: SoilType[] = [
  { id: 1, soil_name: 'Black Soil', name_kn: 'ಕಪ್ಪು ಮಣ್ಣು', description: 'Moisture-retentive clay soil' },
  { id: 2, soil_name: 'Red Soil', name_kn: 'ಕೆಂಪು ಮಣ್ಣು', description: 'Porous upland soil' },
];

const MOCK_SEASONS: Season[] = [
  { id: 1, season_name: 'Kharif', name_kn: 'ಖರೀಫ್ (ಮುಂಗಾರು)', description: 'Monsoon season' },
  { id: 2, season_name: 'Rabi', name_kn: 'ರಬಿ (ಹಿಂಗಾರು)', description: 'Winter season' },
];

const MOCK_OVERVIEW: DistrictOverview = {
  district: MOCK_DISTRICTS[0],
  recorded_crops_count: 2,
  main_crops: [{ crop_id: 1, crop_name: 'Cotton', crop_name_kn: 'ಹತ್ತಿ' }],
  most_cultivated_crop: { crop_id: 1, crop_name: 'Cotton', crop_name_kn: 'ಹತ್ತಿ' },
  total_area_hectares: 84500,
  total_production_tonnes: 118300,
  available_years: [2023],
  has_statistics: true,
  is_sample_data: true,
  data_sources: ['Illustrative Sample Data'],
};

const MOCK_DISTRICT_CROPS: DistrictCropRecord[] = [
  {
    id: 1,
    crop_id: 1,
    crop_name: 'Cotton',
    crop_name_kn: 'ಹತ್ತಿ',
    category: 'Fiber',
    category_kn: 'ನಾರು ಬೆಳೆ',
    image_url: null,
    description: 'Warm-season fiber crop.',
    description_kn: 'ಬೆಚ್ಚಗಿನ ಹವಾಮಾನದ ನಾರು ಬೆಳೆ.',
    season_id: 1,
    season_name: 'Kharif',
    season_name_kn: 'ಖರೀಫ್ (ಮುಂಗಾರು)',
    year: 2023,
    area_hectares: 84500,
    production_tonnes: 118300,
    yield_kg_per_hectare: 1400,
    source: 'Illustrative Sample Data',
    is_sample_data: true,
  },
];

const MOCK_DISTRICT_STATS: DistrictStatistics = {
  district_id: 13,
  district_name: 'Dharwad',
  district_name_kn: 'ಧಾರವಾಡ',
  has_data: true,
  selected_year: 2023,
  available_years: [2023],
  area_by_crop: [{ crop_id: 1, crop_name: 'Cotton', crop_name_kn: 'ಹತ್ತಿ', value: 84500 }],
  production_by_crop: [{ crop_id: 1, crop_name: 'Cotton', crop_name_kn: 'ಹತ್ತಿ', value: 118300 }],
  yield_by_crop: [{ crop_id: 1, crop_name: 'Cotton', crop_name_kn: 'ಹತ್ತಿ', value: 1400 }],
  seasonal_distribution: [
    {
      season_id: 1,
      season_name: 'Kharif',
      season_name_kn: 'ಖರೀಫ್ (ಮುಂಗಾರು)',
      crop_count: 1,
      total_area_hectares: 84500,
    },
  ],
  data_source: 'Illustrative Sample Data',
  is_sample_data: true,
};

const MOCK_RANKINGS: DistrictRankings = {
  district_id: 13,
  rank_by: 'area',
  items: MOCK_DISTRICT_CROPS,
};

const MOCK_RECOMMEND_RESPONSE: RecommendationResponse = {
  district: MOCK_DISTRICTS[0],
  recommendations: [
    {
      crop_id: 1,
      crop_name: 'Cotton',
      crop_name_kn: 'ಹತ್ತಿ',
      season: 'Kharif',
      season_kn: 'ಖರೀಫ್ (ಮುಂಗಾರು)',
      suitable_soils: ['Black Soil', 'Alluvial Soil'],
      suitable_soils_kn: ['ಕಪ್ಪು ಮಣ್ಣು', 'ಮೆಕ್ಕಲು ಮಣ್ಣು'],
      min_rainfall: 600,
      max_rainfall: 1100,
      rainfall_suitability: 'Optimal (600–1100 mm)',
      rainfall_suitability_kn: 'ಸೂಕ್ತ (600–1100 ಮಿ.ಮೀ)',
      water_requirement: 'Medium',
      crop_duration_days: 165,
      suitability_score: 100,
      suitability_status: 'Highly Suitable',
      description: 'Warm-season fiber crop.',
      description_kn: 'ನಾರು ಬೆಳೆ.',
      image_url: null,
      local_cultivation_status: 'Locally Cultivated',
      local_area_hectares: 84500,
      reason_en: 'Compatible with Black Soil and Kharif season.',
      reason_kn: 'ಕಪ್ಪು ಮಣ್ಣು ಮತ್ತು ಖರೀಫ್ ಋತುವಿಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ.',
      rotation_suggestion: {
        crop_id: 2,
        crop_name: 'Gram',
        crop_name_kn: 'ಕಡಲೆ',
        season: 'Rabi',
        season_kn: 'ರಬಿ (ಹಿಂಗಾರು)',
        image_url: null,
        water_requirement: 'Low',
        crop_duration_days: 110,
        min_rainfall: 300,
        max_rainfall: 700,
        suitable_soils: ['Black Soil'],
        status: 'Provisional',
        reason: 'Next-season rainfall and water conditions have not been provided.',
        reason_kn: 'ಮುಂದಿನ ಋತುವಿನ ಮಳೆ ಮತ್ತು ನೀರಿನ ಮಾಹಿತಿ ನೀಡಲಾಗಿಲ್ಲ.',
        agronomic_note:
          'Legumes such as Gram can contribute nitrogen to the soil through biological nitrogen fixation.',
        agronomic_note_kn: 'ಕಡಲೆ ಬೆಳೆ ಮಣ್ಣಿಗೆ ನೈಸರ್ಗಿಕ ಸಾರಜನಕವನ್ನು ಒದಗಿಸಲು ನೆರವಾಗುತ್ತದೆ.',
        suitability_score: null,
      },
    },
  ],
  rotation_suggestion: {
    crop_id: 2,
    crop_name: 'Gram',
    crop_name_kn: 'ಕಡಲೆ',
    season: 'Rabi',
    season_kn: 'ರಬಿ (ಹಿಂಗಾರು)',
    image_url: null,
    water_requirement: 'Low',
    crop_duration_days: 110,
    min_rainfall: 300,
    max_rainfall: 700,
    suitable_soils: ['Black Soil'],
    status: 'Provisional',
    reason: 'Next-season rainfall and water conditions have not been provided.',
    reason_kn: 'ಮುಂದಿನ ಋತುವಿನ ಮಳೆ ಮತ್ತು ನೀರಿನ ಮಾಹಿತಿ ನೀಡಲಾಗಿಲ್ಲ.',
    agronomic_note:
      'Legumes such as Gram can contribute nitrogen to the soil through biological nitrogen fixation.',
    agronomic_note_kn: 'ಕಡಲೆ ಬೆಳೆ ಮಣ್ಣಿಗೆ ನೈಸರ್ಗಿಕ ಸಾರಜನಕವನ್ನು ಒದಗಿಸಲು ನೆರವಾಗುತ್ತದೆ.',
    suitability_score: null,
  },
  message: null,
  scoring_methodology: { soil: 30, season: 30, rainfall: 25, water: 15 },
};

const MOCK_CROP_DETAIL: CropDetail = {
  id: 1,
  crop_name: 'Cotton',
  name_kn: 'ಹತ್ತಿ',
  category: 'Fiber',
  category_kn: 'ನಾರು ಬೆಳೆ',
  season_id: 1,
  season_name: 'Kharif',
  season_name_kn: 'ಖರೀಫ್ (ಮುಂಗಾರು)',
  min_rainfall: 600,
  max_rainfall: 1100,
  water_requirement: 'Medium',
  crop_duration_days: 165,
  ideal_next_crop_id: 2,
  description: 'Warm-season fiber crop thriving in black soil.',
  description_kn: 'ಕಪ್ಪು ಮಣ್ಣಿನಲ್ಲಿ ಚೆನ್ನಾಗಿ ಬೆಳೆಯುವ ನಾರು ಬೆಳೆ.',
  image_url: null,
  suitable_soils: ['Black Soil', 'Alluvial Soil'],
  suitable_soils_kn: ['ಕಪ್ಪು ಮಣ್ಣು', 'ಮೆಕ್ಕಲು ಮಣ್ಣು'],
  ideal_next_crop: MOCK_RECOMMEND_RESPONSE.rotation_suggestion,
};

function mockFetch(overrides?: { failOptions?: boolean }) {
  return vi.fn((input: RequestInfo | URL) => {
    const url = String(input);
    if (overrides?.failOptions && url.includes('/soil-types')) {
      return Promise.resolve(
        new Response(JSON.stringify({ detail: 'Backend unreachable' }), { status: 503 })
      );
    }
    if (url.includes('/districts?')) {
      return Promise.resolve(new Response(JSON.stringify(MOCK_DISTRICTS), { status: 200 }));
    }
    if (url.includes('/overview')) {
      return Promise.resolve(new Response(JSON.stringify(MOCK_OVERVIEW), { status: 200 }));
    }
    if (url.includes('/statistics')) {
      return Promise.resolve(new Response(JSON.stringify(MOCK_DISTRICT_STATS), { status: 200 }));
    }
    if (url.includes('/rankings')) {
      return Promise.resolve(new Response(JSON.stringify(MOCK_RANKINGS), { status: 200 }));
    }
    if (url.includes('/districts/13/crops') || url.includes('/districts/18/crops')) {
      return Promise.resolve(new Response(JSON.stringify(MOCK_DISTRICT_CROPS), { status: 200 }));
    }
    if (url.endsWith('/soil-types')) {
      return Promise.resolve(new Response(JSON.stringify(MOCK_SOILS), { status: 200 }));
    }
    if (url.endsWith('/seasons')) {
      return Promise.resolve(new Response(JSON.stringify(MOCK_SEASONS), { status: 200 }));
    }
    if (url.endsWith('/recommend')) {
      return Promise.resolve(
        new Response(JSON.stringify(MOCK_RECOMMEND_RESPONSE), { status: 200 })
      );
    }
    if (url.endsWith('/crops/1')) {
      return Promise.resolve(new Response(JSON.stringify(MOCK_CROP_DETAIL), { status: 200 }));
    }
    return Promise.resolve(new Response(JSON.stringify({ detail: 'Not found' }), { status: 404 }));
  });
}

describe('Raitha Mitra AI Frontend', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders homepage with official branding and navigates to recommendation form', async () => {
    vi.stubGlobal('fetch', mockFetch());
    const user = userEvent.setup();
    render(<App />);

    expect(
      screen.getByRole('heading', { name: 'Grow Smarter, Choose the Right Crop.' })
    ).toBeInTheDocument();

    await user.click(screen.getAllByRole('link', { name: /Get Crop Recommendation/i })[0]);
    expect(await screen.findByRole('heading', { name: 'Crop Recommendation' })).toBeInTheDocument();
  });

  it('switches between English and Kannada and persists selection in localStorage', async () => {
    vi.stubGlobal('fetch', mockFetch());
    const user = userEvent.setup();
    render(<App />);

    const knButton = screen.getAllByRole('button', { name: 'ಕನ್ನಡ' })[0];
    await user.click(knButton);

    expect(
      await screen.findByRole('heading', {
        name: 'ಜಾಣ್ಮೆಯಿಂದ ಬೆಳೆಯಿರಿ, ಸರಿಯಾದ ಬೆಳೆ ಆಯ್ಕೆಮಾಡಿ.',
      })
    ).toBeInTheDocument();
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('kn');

    const enButton = screen.getAllByRole('button', { name: 'EN' })[0];
    await user.click(enButton);
    expect(
      await screen.findByRole('heading', { name: 'Grow Smarter, Choose the Right Crop.' })
    ).toBeInTheDocument();
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en');
  });

  it('renders Regional Crop Explorer with Karnataka districts, statistics, and rankings', async () => {
    vi.stubGlobal('fetch', mockFetch());
    window.history.pushState({}, '', '/regional-crops');
    const user = userEvent.setup();
    render(<App />);

    expect(
      await screen.findByRole('heading', { name: 'Regional Crop Explorer' })
    ).toBeInTheDocument();
    expect(await screen.findByText(/District Overview — Dharwad/i)).toBeInTheDocument();
    expect(screen.getByText('Agricultural Statistics & Rankings')).toBeInTheDocument();

    // Switch to Kannada while staying on /regional-crops
    await user.click(screen.getAllByRole('button', { name: 'ಕನ್ನಡ' })[0]);
    expect(
      await screen.findByRole('heading', { name: 'ಜಿಲ್ಲಾವಾರು ಬೆಳೆ ಅನ್ವೇಷಣೆ' })
    ).toBeInTheDocument();
    expect((await screen.findAllByText(/ಧಾರವಾಡ/)).length).toBeGreaterThanOrEqual(2);
  });

  it('displays API error state when soil types fail to load', async () => {
    vi.stubGlobal('fetch', mockFetch({ failOptions: true }));
    window.history.pushState({}, '', '/recommend');
    render(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Backend unreachable');
    expect(screen.getByRole('button', { name: 'Try Again' })).toBeInTheDocument();
  });

  it('validates required form fields before submission', async () => {
    vi.stubGlobal('fetch', mockFetch());
    window.history.pushState({}, '', '/recommend');
    const user = userEvent.setup();
    render(<App />);

    const submitBtn = await screen.findByRole('button', { name: 'Find Suitable Crops' });
    await user.click(submitBtn);

    expect(await screen.findByText('Please select your field soil type.')).toBeInTheDocument();
    expect(screen.getByText('Please select the current farming season.')).toBeInTheDocument();
    expect(
      screen.getByText('Please enter expected rainfall in millimeters.')
    ).toBeInTheDocument();
    expect(screen.getByText('Please select your water availability level.')).toBeInTheDocument();
  });

  it('submits form, displays recommendations, rotation pairing, and navigates to crop details', async () => {
    vi.stubGlobal('fetch', mockFetch());
    window.history.pushState({}, '', '/recommend');
    const user = userEvent.setup();
    render(<App />);

    await screen.findByRole('option', { name: 'Black Soil' });

    await user.selectOptions(screen.getByLabelText(/Karnataka District/i), '13');
    await user.selectOptions(screen.getByLabelText(/Soil Type/i), '1');
    await user.selectOptions(screen.getByLabelText(/Current Season/i), '1');
    await user.type(screen.getByLabelText(/Expected Rainfall/i), '800');
    await user.selectOptions(screen.getByLabelText(/Water Availability/i), 'Medium');

    await user.click(screen.getByRole('button', { name: 'Find Suitable Crops' }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Recommended Crops for Your Field' })
      ).toBeInTheDocument();
    });

    expect(screen.getByText(/District Context: Dharwad, Karnataka/i)).toBeInTheDocument();
    expect(screen.getByText('Locally Cultivated')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Smart Crop Rotation Pairing/i })
    ).toBeInTheDocument();
    expect(screen.getByText('Provisional')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /View Crop Details/i }));
    expect(await screen.findByRole('heading', { name: 'Cotton' })).toBeInTheDocument();
    expect(screen.getByText('165 days')).toBeInTheDocument();
  });
});
