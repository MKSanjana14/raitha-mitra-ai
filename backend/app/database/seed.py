"""Illustrative seed data for Raitha Mitra AI (including 31 Karnataka districts & Kannada labels).

NOTE: All crop suitability ranges, water requirements, rotation pairings, and
district_crop_statistics below are illustrative sample records for development
and testing. Before production use, import verified DES/APY statistics via
app.services.csv_importer and validate agronomic ranges with local experts.
"""

from sqlalchemy.orm import Session

from app.database.session import SessionLocal
from app.models.crop import (
    Crop,
    CropSoil,
    District,
    DistrictCropStatistic,
    Season,
    SoilType,
)

SAMPLE_SEASONS = [
    {
        "season_name": "Kharif",
        "name_kn": "ಖರೀಫ್ (ಮುಂಗಾರು)",
        "description": "Monsoon cropping season (typically June to October) suited to rain-fed and warm-weather crops.",
        "description_kn": "ಮಳೆಗಾಲದ ಕೃಷಿ ಋತು (ಸಾಮಾನ್ಯವಾಗಿ ಜೂನ್‌ನಿಂದ ಅಕ್ಟೋಬರ್), ಮಳೆ ಆಧಾರಿತ ಮತ್ತು ಬೆಚ್ಚಗಿನ ಹವಾಮಾನದ ಬೆಳೆಗಳಿಗೆ ಸೂಕ್ತ.",
    },
    {
        "season_name": "Rabi",
        "name_kn": "ರಬಿ (ಹಿಂಗಾರು)",
        "description": "Winter cropping season (typically October to March) suited to cooler temperatures and residual soil moisture or irrigation.",
        "description_kn": "ಚಳಿಗಾಲದ ಕೃಷಿ ಋತು (ಸಾಮಾನ್ಯವಾಗಿ ಅಕ್ಟೋಬರ್‌ನಿಂದ ಮಾರ್ಚ್), ತಂಪಾದ ಹವಾಮಾನ ಮತ್ತು ಉಳಿದ ಮಣ್ಣಿನ ತೇವಾಂಶಕ್ಕೆ ಸೂಕ್ತ.",
    },
    {
        "season_name": "Zaid",
        "name_kn": "ಜೈದ್ (ಬೇಸಿಗೆ)",
        "description": "Summer cropping season (typically March to June) between Rabi and Kharif, relying on irrigation for short-duration crops.",
        "description_kn": "ಬೇಸಿಗೆ ಕೃಷಿ ಋತು (ಸಾಮಾನ್ಯವಾಗಿ ಮಾರ್ಚ್‌ನಿಂದ ಜೂನ್), ನೀರಾವರಿ ಆಧಾರಿತ ಅಲ್ಪಾವಧಿ ಬೆಳೆಗಳಿಗೆ ಸೂಕ್ತ.",
    },
]

SAMPLE_SOIL_TYPES = [
    {
        "soil_name": "Black Soil",
        "name_kn": "ಕಪ್ಪು ಮಣ್ಣು",
        "description": "Moisture-retentive clay-rich regur soil well suited to cotton, pulses, and oilseeds.",
        "description_kn": "ತೇವಾಂಶ ಹಿಡಿದಿಟ್ಟುಕೊಳ್ಳುವ ಎರೆ (ಕಪ್ಪು) ಮಣ್ಣು; ಹತ್ತಿ, ಬೇಳೆಕಾಳು ಮತ್ತು ಎಣ್ಣೆಕಾಳು ಬೆಳೆಗಳಿಗೆ ಉತ್ತಮ.",
    },
    {
        "soil_name": "Red Soil",
        "name_kn": "ಕೆಂಪು ಮಣ್ಣು",
        "description": "Porous, iron-rich soil common in upland regions; responds well to organic matter and timely irrigation.",
        "description_kn": "ನೀರು ಬಸಿದುಹೋಗುವ ಕೆಂಪು ಮಣ್ಣು; ಸಾವಯವ ಗೊಬ್ಬರ ಮತ್ತು ಸಮಯೋಚಿತ ನೀರಾವರಿಗೆ ಚೆನ್ನಾಗಿ ಸ್ಪಂದಿಸುತ್ತದೆ.",
    },
    {
        "soil_name": "Alluvial Soil",
        "name_kn": "ಮೆಕ್ಕಲು ಮಣ್ಣು",
        "description": "Fertile river-deposited soil with balanced drainage, supporting cereals, sugarcane, and vegetables.",
        "description_kn": "ನದಿ ತೀರದ ಫಲವತ್ತಾದ ಮೆಕ್ಕಲು ಮಣ್ಣು; ಧಾನ್ಯಗಳು, ಕಬ್ಬು ಮತ್ತು ತರಕಾರಿಗಳಿಗೆ ಸೂಕ್ತ.",
    },
    {
        "soil_name": "Sandy Soil",
        "name_kn": "ಮರಳು ಮಣ್ಣು",
        "description": "Light, fast-draining soil suited to drought-tolerant millets, groundnut, and cucurbits.",
        "description_kn": "ಹಗುರವಾದ ಮತ್ತು ಬೇಗ ನೀರು ಬಸಿಯುವ ಮರಳು ಮಣ್ಣು; ಸಿರಿಧಾನ್ಯ, ಶೇಂಗಾ ಮತ್ತು ಬಳ್ಳಿ ಬೆಳೆಗಳಿಗೆ ಸೂಕ್ತ.",
    },
    {
        "soil_name": "Clay Soil",
        "name_kn": "ಜೇಡಿ ಮಣ್ಣು",
        "description": "Heavy, high-water-holding soil appropriate for water-intensive crops like paddy when drainage is managed.",
        "description_kn": "ಹೆಚ್ಚು ನೀರು ಹಿಡಿದಿಡುವ ಜೇಡಿ ಮಣ್ಣು; ಭತ್ತದಂತಹ ಹೆಚ್ಚು ನೀರು ಬೇಕಾಗುವ ಬೆಳೆಗಳಿಗೆ ಸೂಕ್ತ.",
    },
    {
        "soil_name": "Loamy Soil",
        "name_kn": "ದೋಮಟಿ (ಮಿಶ್ರ) ಮಣ್ಣು",
        "description": "Balanced sand-silt-clay texture offering good aeration, nutrient retention, and drainage for diverse crops.",
        "description_kn": "ಮರಳು, ಹೂಳು ಮತ್ತು ಜೇಡಿ ಸಮತೋಲಿತವಾಗಿರುವ ಫಲವತ್ತಾದ ಮಣ್ಣು; ಬಹುತೇಕ ಎಲ್ಲಾ ಬೆಳೆಗಳಿಗೆ ಉತ್ತಮ.",
    },
]

SAMPLE_CROPS = [
    {
        "crop_name": "Cotton",
        "name_kn": "ಹತ್ತಿ",
        "category": "Fiber",
        "category_kn": "ನಾರು ಬೆಳೆ",
        "season": "Kharif",
        "min_rainfall": 600.0,
        "max_rainfall": 1100.0,
        "water_requirement": "Medium",
        "crop_duration_days": 165,
        "soils": ["Black Soil", "Alluvial Soil", "Loamy Soil"],
        "next_crop": "Gram",
        "description": "Warm-season fiber crop thriving in moisture-retentive black and loamy soils with moderate monsoon rainfall. (Sample data — verify for local cultivar.)",
        "description_kn": "ತೇವಾಂಶ ಹಿಡಿದಿಡುವ ಕಪ್ಪು ಮತ್ತು ದೋಮಟಿ ಮಣ್ಣಿನಲ್ಲಿ ಮಧ್ಯಮ ಮುಂಗಾರು ಮಳೆಯೊಂದಿಗೆ ಚೆನ್ನಾಗಿ ಬೆಳೆಯುವ ನಾರು ಬೆಳೆ. (ಮಾದರಿ ಮಾಹಿತಿ.)",
        "image_url": "https://images.unsplash.com/photo-1595079676339-1534801ad6cf?auto=format&fit=crop&w=900&q=80",
    },
    {
        "crop_name": "Gram",
        "name_kn": "ಕಡಲೆ",
        "category": "Pulse",
        "category_kn": "ಬೇಳೆಕಾಳು",
        "season": "Rabi",
        "min_rainfall": 300.0,
        "max_rainfall": 700.0,
        "water_requirement": "Low",
        "crop_duration_days": 110,
        "soils": ["Black Soil", "Loamy Soil", "Alluvial Soil", "Red Soil"],
        "next_crop": "Watermelon",
        "description": "Cool-season pulse (chickpea) that can contribute nitrogen to soil through biological nitrogen fixation when inoculated and managed properly. (Sample data.)",
        "description_kn": "ತಂಪಾದ ಹವಾಮಾನದ ಬೇಳೆಕಾಳು ಬೆಳೆ; ಮಣ್ಣಿಗೆ ನೈಸರ್ಗಿಕ ಸಾರಜನಕವನ್ನು ಒದಗಿಸಲು ನೆರವಾಗುತ್ತದೆ. (ಮಾದರಿ ಮಾಹಿತಿ.)",
        "image_url": "https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&w=900&q=80",
    },
    {
        "crop_name": "Rice (Paddy)",
        "name_kn": "ಭತ್ತ",
        "category": "Cereal",
        "category_kn": "ಧಾನ್ಯ ಬೆಳೆ",
        "season": "Kharif",
        "min_rainfall": 1000.0,
        "max_rainfall": 2000.0,
        "water_requirement": "High",
        "crop_duration_days": 135,
        "soils": ["Clay Soil", "Alluvial Soil", "Loamy Soil"],
        "next_crop": "Wheat",
        "description": "Staple monsoon cereal requiring abundant water availability and moisture-retentive clay or alluvial soils. (Sample data.)",
        "description_kn": "ಹೆಚ್ಚು ನೀರು ಮತ್ತು ತೇವಾಂಶ ಹಿಡಿದಿಡುವ ಜೇಡಿ ಅಥವಾ ಮೆಕ್ಕಲು ಮಣ್ಣಿನಲ್ಲಿ ಬೆಳೆಯುವ ಪ್ರಮುಖ ಆಹಾರ ಧಾನ್ಯ. (ಮಾದರಿ ಮಾಹಿತಿ.)",
        "image_url": "https://images.unsplash.com/photo-1536617621572-1d5f1e6269a0?auto=format&fit=crop&w=900&q=80",
    },
    {
        "crop_name": "Wheat",
        "name_kn": "ಗೋಧಿ",
        "category": "Cereal",
        "category_kn": "ಧಾನ್ಯ ಬೆಳೆ",
        "season": "Rabi",
        "min_rainfall": 350.0,
        "max_rainfall": 750.0,
        "water_requirement": "Medium",
        "crop_duration_days": 125,
        "soils": ["Alluvial Soil", "Loamy Soil", "Clay Soil", "Black Soil"],
        "next_crop": "Moong (Green Gram)",
        "description": "Major winter cereal suited to fertile alluvial and loamy soils with cool vegetative growth and moderate irrigation. (Sample data.)",
        "description_kn": "ಚಳಿಗಾಲದಲ್ಲಿ ಫಲವತ್ತಾದ ಮೆಕ್ಕಲು ಮತ್ತು ದೋಮಟಿ ಮಣ್ಣಿನಲ್ಲಿ ಮಧ್ಯಮ ನೀರಾವರಿಯೊಂದಿಗೆ ಬೆಳೆಯುವ ಧಾನ್ಯ ಬೆಳೆ. (ಮಾದರಿ ಮಾಹಿತಿ.)",
        "image_url": "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=900&q=80",
    },
    {
        "crop_name": "Maize",
        "name_kn": "ಮೆಕ್ಕೆಜೋಳ",
        "category": "Cereal",
        "category_kn": "ಧಾನ್ಯ ಬೆಳೆ",
        "season": "Kharif",
        "min_rainfall": 500.0,
        "max_rainfall": 1000.0,
        "water_requirement": "Medium",
        "crop_duration_days": 105,
        "soils": ["Loamy Soil", "Alluvial Soil", "Red Soil"],
        "next_crop": "Mustard",
        "description": "Versatile cereal crop preferring well-drained loamy or alluvial soils and moderate rainfall without waterlogging. (Sample data.)",
        "description_kn": "ನೀರು ನಿಲ್ಲದ ದೋಮಟಿ ಅಥವಾ ಕೆಂಪು ಮಣ್ಣಿನಲ್ಲಿ ಮಧ್ಯಮ ಮಳೆಯೊಂದಿಗೆ ಬೆಳೆಯುವ ಬಹುಪಯೋಗಿ ಬೆಳೆ. (ಮಾದರಿ ಮಾಹಿತಿ.)",
        "image_url": "https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=900&q=80",
    },
    {
        "crop_name": "Mustard",
        "name_kn": "ಸಾಸಿವೆ",
        "category": "Oilseed",
        "category_kn": "ಎಣ್ಣೆಕಾಳು",
        "season": "Rabi",
        "min_rainfall": 250.0,
        "max_rainfall": 550.0,
        "water_requirement": "Low",
        "crop_duration_days": 115,
        "soils": ["Loamy Soil", "Alluvial Soil", "Sandy Soil"],
        "next_crop": "Cucumber",
        "description": "Cool-season oilseed crop with modest water needs, well adapted to light-to-medium textured soils. (Sample data.)",
        "description_kn": "ಕಡಿಮೆ ನೀರಿನ ಅವಶ್ಯಕತೆಯುಳ್ಳ ಚಳಿಗಾಲದ ಎಣ್ಣೆಕಾಳು ಬೆಳೆ; ಹಗುರ ಮತ್ತು ದೋಮಟಿ ಮಣ್ಣಿಗೆ ಸೂಕ್ತ. (ಮಾದರಿ ಮಾಹಿತಿ.)",
        "image_url": "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80",
    },
    {
        "crop_name": "Soybean",
        "name_kn": "ಸೋಯಾಬೀನ್",
        "category": "Oilseed",
        "category_kn": "ಎಣ್ಣೆಕಾಳು",
        "season": "Kharif",
        "min_rainfall": 550.0,
        "max_rainfall": 950.0,
        "water_requirement": "Medium",
        "crop_duration_days": 100,
        "soils": ["Black Soil", "Loamy Soil", "Red Soil"],
        "next_crop": "Wheat",
        "description": "Kharif legume oilseed that can support biological nitrogen fixation while providing protein-rich grain. (Sample data.)",
        "description_kn": "ಮುಂಗಾರು ಹಂಗಾಮಿನ ಎಣ್ಣೆಕಾಳು ಮತ್ತು ಬೇಳೆಕಾಳು ಬೆಳೆ; ಮಣ್ಣಿನ ಫಲವತ್ತತೆಗೆ ಪೂರಕವಾಗಿದೆ. (ಮಾದರಿ ಮಾಹಿತಿ.)",
        "image_url": "https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=900&q=80",
    },
    {
        "crop_name": "Groundnut",
        "name_kn": "ಶೇಂಗಾ (ನೆಲಗಡಲೆ)",
        "category": "Oilseed",
        "category_kn": "ಎಣ್ಣೆಕಾಳು",
        "season": "Kharif",
        "min_rainfall": 450.0,
        "max_rainfall": 850.0,
        "water_requirement": "Low",
        "crop_duration_days": 115,
        "soils": ["Sandy Soil", "Red Soil", "Loamy Soil"],
        "next_crop": "Gram",
        "description": "Legume oilseed suited to loose, well-drained sandy and red soils that allow easy peg penetration. (Sample data.)",
        "description_kn": "ಸಡಿಲವಾದ ಮರಳು ಮತ್ತು ಕೆಂಪು ಮಣ್ಣಿನಲ್ಲಿ ಕಡಿಮೆ ನೀರಿನಲ್ಲಿ ಬೆಳೆಯುವ ಪ್ರಮುಖ ಎಣ್ಣೆಕಾಳು ಬೆಳೆ. (ಮಾದರಿ ಮಾಹಿತಿ.)",
        "image_url": "https://images.unsplash.com/photo-1567892320421-1c657571ea4a?auto=format&fit=crop&w=900&q=80",
    },
    {
        "crop_name": "Bajra (Pearl Millet)",
        "name_kn": "ಸಜ್ಜೆ",
        "category": "Millet",
        "category_kn": "ಸಿರಿಧಾನ್ಯ",
        "season": "Kharif",
        "min_rainfall": 250.0,
        "max_rainfall": 600.0,
        "water_requirement": "Low",
        "crop_duration_days": 85,
        "soils": ["Sandy Soil", "Red Soil", "Loamy Soil"],
        "next_crop": "Mustard",
        "description": "Hardy dryland cereal adapted to low-rainfall regions and light sandy or red soils. (Sample data.)",
        "description_kn": "ಕಡಿಮೆ ಮಳೆ ಬೀಳುವ ಒಣಭೂಮಿ ಪ್ರದೇಶಗಳಿಗೆ ಮತ್ತು ಮರಳು ಅಥವಾ ಕೆಂಪು ಮಣ್ಣಿಗೆ ಸೂಕ್ತವಾದ ಸಿರಿಧಾನ್ಯ. (ಮಾದರಿ ಮಾಹಿತಿ.)",
        "image_url": "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=900&q=80",
    },
    {
        "crop_name": "Moong (Green Gram)",
        "name_kn": "ಹೆಸರು ಕಾಳು",
        "category": "Pulse",
        "category_kn": "ಬೇಳೆಕಾಳು",
        "season": "Zaid",
        "min_rainfall": 200.0,
        "max_rainfall": 450.0,
        "water_requirement": "Low",
        "crop_duration_days": 65,
        "soils": ["Loamy Soil", "Alluvial Soil", "Sandy Soil", "Black Soil"],
        "next_crop": "Rice (Paddy)",
        "description": "Short-duration summer pulse that fits between Rabi and Kharif and can contribute nitrogen via biological fixation. (Sample data.)",
        "description_kn": "ಅಲ್ಪಾವಧಿಯ ಬೇಸಿಗೆ ಬೇಳೆಕಾಳು ಬೆಳೆ; ಮಣ್ಣಿಗೆ ಸಾರಜನಕ ಸೇರಿಸಲು ಸಹಕಾರಿ. (ಮಾದರಿ ಮಾಹಿತಿ.)",
        "image_url": "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80",
    },
    {
        "crop_name": "Watermelon",
        "name_kn": "ಕಲ್ಲಂಗಡಿ",
        "category": "Fruit",
        "category_kn": "ಹಣ್ಣು ಬೆಳೆ",
        "season": "Zaid",
        "min_rainfall": 150.0,
        "max_rainfall": 400.0,
        "water_requirement": "Medium",
        "crop_duration_days": 85,
        "soils": ["Sandy Soil", "Loamy Soil", "Alluvial Soil"],
        "next_crop": "Cotton",
        "description": "Warm-season cucurbit suited to well-drained sandy and loamy soils with controlled summer irrigation. (Sample data.)",
        "description_kn": "ಬೇಸಿಗೆಯಲ್ಲಿ ಮರಳು ಮಿಶ್ರಿತ ಮತ್ತು ದೋಮಟಿ ಮಣ್ಣಿನಲ್ಲಿ ನಿಯಂತ್ರಿತ ನೀರಾವರಿಯೊಂದಿಗೆ ಬೆಳೆಯುವ ಹಣ್ಣು ಬೆಳೆ. (ಮಾದರಿ ಮಾಹಿತಿ.)",
        "image_url": "https://images.unsplash.com/photo-1563114773-84221bd62daa?auto=format&fit=crop&w=900&q=80",
    },
    {
        "crop_name": "Cucumber",
        "name_kn": "ಸೌತೆಕಾಯಿ",
        "category": "Vegetable",
        "category_kn": "ತರಕಾರಿ",
        "season": "Zaid",
        "min_rainfall": 150.0,
        "max_rainfall": 400.0,
        "water_requirement": "Medium",
        "crop_duration_days": 60,
        "soils": ["Loamy Soil", "Sandy Soil", "Alluvial Soil"],
        "next_crop": "Maize",
        "description": "Fast-maturing summer vegetable thriving in warm conditions with steady, moderate moisture. (Sample data.)",
        "description_kn": "ಬೇಗನೆ ಫಸಲು ನೀಡುವ ಬೇಸಿಗೆ ತರಕಾರಿ ಬೆಳೆ; ಮಧ್ಯಮ ತೇವಾಂಶವಿರುವ ದೋಮಟಿ ಮಣ್ಣಿಗೆ ಸೂಕ್ತ. (ಮಾದರಿ ಮಾಹಿತಿ.)",
        "image_url": "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?auto=format&fit=crop&w=900&q=80",
    },
    {
        "crop_name": "Sugarcane",
        "name_kn": "ಕಬ್ಬು",
        "category": "Cash Crop",
        "category_kn": "ವಾಣಿಜ್ಯ ಬೆಳೆ",
        "season": "Kharif",
        "min_rainfall": 1100.0,
        "max_rainfall": 1800.0,
        "water_requirement": "High",
        "crop_duration_days": 330,
        "soils": ["Alluvial Soil", "Black Soil", "Loamy Soil"],
        "next_crop": None,
        "description": "Long-duration cash crop requiring high water availability and deep fertile soils; occupies the field across multiple seasons. (Sample data.)",
        "description_kn": "ಹೆಚ್ಚು ನೀರು ಮತ್ತು ಆಳವಾದ ಫಲವತ್ತಾದ ಮಣ್ಣು ಬೇಕಾಗುವ ವಾರ್ಷಿಕ ವಾಣಿಜ್ಯ ಬೆಳೆ. (ಮಾದರಿ ಮಾಹಿತಿ.)",
        "image_url": "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=900&q=80",
    },
]

# All 31 districts of Karnataka with verified Kannada names
KARNATAKA_DISTRICTS = [
    ("Bagalkote", "ಬಾಗಲಕೋಟೆ", "Northern Karnataka district with black and alluvial soils along the Krishna and Ghataprabha basins.", "ಕೃಷ್ಣಾ ಮತ್ತು ಘಟಪ್ರಭಾ ನದಿ ಪಾತ್ರದ ಕಪ್ಪು ಹಾಗೂ ಮೆಕ್ಕಲು ಮಣ್ಣು ಹೊಂದಿರುವ ಉತ್ತರ ಕರ್ನಾಟಕದ ಜಿಲ್ಲೆ."),
    ("Ballari", "ಬಳ್ಳಾರಿ", "Dry-to-semi-arid district supported by Tungabhadra canal irrigation and rainfed red/black soils.", "ತುಂಗಭದ್ರಾ ಕಾಲುವೆ ನೀರಾವರಿ ಹಾಗೂ ಕೆಂಪು-ಕಪ್ಪು ಮಣ್ಣನ್ನು ಹೊಂದಿರುವ ಜಿಲ್ಲೆ."),
    ("Belagavi", "ಬೆಳಗಾವಿ", "Diverse agro-climatic district spanning Malnad hills and Krishna plains; known for sugarcane, maize, and pulses.", "ಮಲೆನಾಡು ಮತ್ತು ಕೃಷ್ಣಾ ಬಯಲು ಪ್ರದೇಶವನ್ನು ಒಳಗೊಂಡಿರುವ ಪ್ರಮುಖ ಕೃಷಿ ಜಿಲ್ಲೆ."),
    ("Bengaluru Urban", "ಬೆಂಗಳೂರು ನಗರ", "Peri-urban agricultural belt focusing on horticulture, vegetables, and rainfed ragi/maize.", "ತೋಟಗಾರಿಕೆ, ತರಕಾರಿ ಮತ್ತು ಮಳೆ ಆಧಾರಿತ ಬೆಳೆಗಳಿಗೆ ಹೆಸರಾದ ನಗರ ಸುತ್ತಲಿನ ಜಿಲ್ಲೆ."),
    ("Bengaluru Rural", "ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ", "Red-soil upland district cultivating millets, maize, oilseeds, and horticultural crops.", "ಕೆಂಪು ಮಣ್ಣಿನ ಪ್ರದೇಶವಾಗಿದ್ದು ಸಿರಿಧಾನ್ಯ, ಮೆಕ್ಕೆಜೋಳ ಮತ್ತು ಎಣ್ಣೆಕಾಳು ಬೆಳೆಗಳಿಗೆ ಸೂಕ್ತ."),
    ("Bidar", "ಬೀದರ್", "Northern plateau district with black and red lateritic soils suited to pulses, soybean, and sugarcane.", "ಬೇಳೆಕಾಳು, ಸೋಯಾಬೀನ್ ಮತ್ತು ಕಬ್ಬು ಬೆಳೆಯುವ ಉತ್ತರದ ಪ್ರಸ್ಥಭೂಮಿ ಜಿಲ್ಲೆ."),
    ("Chamarajanagar", "ಚಾಮರಾಜನಗರ", "Southern district with red and black soils supporting maize, pulses, oilseeds, and dryland crops.", "ದಕ್ಷಿಣ ಕರ್ನಾಟಕದ ಜಿಲ್ಲೆ; ಮೆಕ್ಕೆಜೋಳ, ಬೇಳೆಕಾಳು ಮತ್ತು ಎಣ್ಣೆಕಾಳು ಬೆಳೆಗಳಿಗೆ ಸೂಕ್ತ."),
    ("Chikkaballapur", "ಚಿಕ್ಕಬಳ್ಳಾಪುರ", "Semi-arid red-soil district known for groundnut, maize, and irrigated horticultural crops.", "ಶೇಂಗಾ, ಮೆಕ್ಕೆಜೋಳ ಮತ್ತು ನೀರಾವರಿ ತೋಟಗಾರಿಕೆಗೆ ಹೆಸರಾದ ಕೆಂಪು ಮಣ್ಣಿನ ಜಿಲ್ಲೆ."),
    ("Chikkamagaluru", "ಚಿಕ್ಕಮಗಳೂರು", "Malnad and transition-zone district with high rainfall in the west and dryland plains in the east.", "ಮಲೆನಾಡು ಮತ್ತು ಬಯಲು ಸೀಮೆಯನ್ನು ಒಳಗೊಂಡ ಹೆಚ್ಚು ಮಳೆ ಬೀಳುವ ಜಿಲ್ಲೆ."),
    ("Chitradurga", "ಚಿತ್ರದುರ್ಗ", "Central dry-zone district with red and black soils cultivating groundnut, cotton, and millets.", "ಶೇಂಗಾ, ಹತ್ತಿ ಮತ್ತು ಸಿರಿಧಾನ್ಯಗಳನ್ನು ಬೆಳೆಯುವ ಮಧ್ಯ ಕರ್ನಾಟಕದ ಒಣಭೂಮಿ ಜಿಲ್ಲೆ."),
    ("Dakshina Kannada", "ದಕ್ಷಿಣ ಕನ್ನಡ", "Coastal high-rainfall district suited to paddy and plantation-associated intercrops.", "ಹೆಚ್ಚು ಮಳೆ ಬೀಳುವ ಕರಾವಳಿ ಜಿಲ್ಲೆ; ಭತ್ತದ ಕೃಷಿಗೆ ಪ್ರಮುಖವಾಗಿದೆ."),
    ("Davanagere", "ದಾವಣಗೆರೆ", "Central Karnataka district with Bhadra irrigation supporting paddy, maize, and cotton.", "ಭದ್ರಾ ನೀರಾವರಿ ಆಶ್ರಿತ ಭತ್ತ, ಮೆಕ್ಕೆಜೋಳ ಮತ್ತು ಹತ್ತಿ ಬೆಳೆಯುವ ಪ್ರಮುಖ ಜಿಲ್ಲೆ."),
    ("Dharwad", "ಧಾರವಾಡ", "Transition-zone black and red soil district noted for cotton, gram, soybean, and wheat.", "ಕಪ್ಪು ಮತ್ತು ಕೆಂಪು ಮಣ್ಣು ಹೊಂದಿರುವ ಜಿಲ್ಲೆ; ಹತ್ತಿ, ಕಡಲೆ, ಸೋಯಾಬೀನ್ ಮತ್ತು ಗೋಧಿಗೆ ಪ್ರಸಿದ್ಧ."),
    ("Gadag", "ಗದಗ", "Northern dry-zone black-soil district cultivating cotton, groundnut, gram, and wheat.", "ಹತ್ತಿ, ಶೇಂಗಾ, ಕಡಲೆ ಮತ್ತು ಗೋಧಿ ಬೆಳೆಯುವ ಕಪ್ಪು ಮಣ್ಣಿನ ಜಿಲ್ಲೆ."),
    ("Hassan", "ಹಾಸನ", "Varied rainfall district across Malnad and southern maidan supporting maize, paddy, and pulses.", "ಮಲೆನಾಡು ಹಾಗೂ ಬಯಲು ಪ್ರದೇಶದ ಮೆಕ್ಕೆಜೋಳ, ಭತ್ತ ಮತ್ತು ಬೇಳೆಕಾಳು ಜಿಲ್ಲೆ."),
    ("Haveri", "ಹಾವೇರಿ", "Central-north transition district cultivating maize, cotton, groundnut, and pulses.", "ಮೆಕ್ಕೆಜೋಳ, ಹತ್ತಿ, ಶೇಂಗಾ ಮತ್ತು ಬೇಳೆಕಾಳು ಬೆಳೆಯುವ ಮಧ್ಯ-ಉತ್ತರ ಜಿಲ್ಲೆ."),
    ("Kalaburagi", "ಕಲಬುರಗಿ", "Major pulse-growing black-soil district in Kalyana Karnataka.", "ಕಲ್ಯಾಣ ಕರ್ನಾಟಕದ ಪ್ರಮುಖ ಬೇಳೆಕಾಳು ಮತ್ತು ಕಪ್ಪು ಮಣ್ಣಿನ ಜಿಲ್ಲೆ."),
    ("Kodagu", "ಕೊಡಗು", "High-rainfall Western Ghats hill district with paddy valleys and plantation agriculture.", "ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಹೆಚ್ಚು ಮಳೆಯ ಜಿಲ್ಲೆ; ಕಣಿವೆಗಳಲ್ಲಿ ಭತ್ತದ ಕೃಷಿ ಪ್ರಮುಖ."),
    ("Kolar", "ಕೋಲಾರ", "Eastern dry-zone red-soil district cultivating groundnut, millets, and vegetables.", "ಕೆಂಪು ಮಣ್ಣಿನ ಪ್ರದೇಶವಾಗಿದ್ದು ಶೇಂಗಾ, ಸಿರಿಧಾನ್ಯ ಮತ್ತು ತರಕಾರಿ ಬೆಳೆಗಳಿಗೆ ಸೂಕ್ತ."),
    ("Koppal", "ಕೊಪ್ಪಳ", "Tungabhadra-irrigated and rainfed district cultivating paddy, bajra, maize, and groundnut.", "ಭತ್ತ, ಸಜ್ಜೆ, ಮೆಕ್ಕೆಜೋಳ ಮತ್ತು ಶೇಂಗಾ ಬೆಳೆಯುವ ಜಿಲ್ಲೆ."),
    ("Mandya", "ಮಂಡ್ಯ", "Cauvery-irrigated southern district renowned for sugarcane and paddy cultivation.", "ಕಾವೇರಿ ನೀರಾವರಿ ಆಶ್ರಿತ ಕಬ್ಬು ಮತ್ತು ಭತ್ತದ ಕೃಷಿಗೆ ಪ್ರಸಿದ್ಧವಾದ ಜಿಲ್ಲೆ."),
    ("Mysuru", "ಮೈಸೂರು", "Southern Karnataka district with red and loamy soils growing paddy, maize, pulses, and cotton.", "ಕೆಂಪು ಮತ್ತು ದೋಮಟಿ ಮಣ್ಣಿನಲ್ಲಿ ಭತ್ತ, ಮೆಕ್ಕೆಜೋಳ, ಬೇಳೆಕಾಳು ಮತ್ತು ಹತ್ತಿ ಬೆಳೆಯುವ ಜಿಲ್ಲೆ."),
    ("Raichur", "ರಾಯಚೂರು", "Krishna–Tungabhadra doab district with black and alluvial soils cultivating paddy, cotton, and gram.", "ಕೃಷ್ಣಾ-ತುಂಗಭದ್ರಾ ನದಿ ನಡುವಿನ ಭತ್ತ, ಹತ್ತಿ ಮತ್ತು ಕಡಲೆ ಬೆಳೆಯುವ ಜಿಲ್ಲೆ."),
    ("Ramanagara", "ರಾಮನಗರ", "Southern red-soil district cultivating millets, pulses, and horticultural crops.", "ಸಿರಿಧಾನ್ಯ, ಬೇಳೆಕಾಳು ಮತ್ತು ತೋಟಗಾರಿಕೆ ಬೆಳೆಗಳಿಗೆ ಸೂಕ್ತವಾದ ಜಿಲ್ಲೆ."),
    ("Shivamogga", "ಶಿವಮೊಗ್ಗ", "Malnad district with abundant monsoon rainfall supporting paddy, maize, and sugarcane.", "ಹೆಚ್ಚು ಮುಂಗಾರು ಮಳೆಯ ಮಲೆನಾಡು ಜಿಲ್ಲೆ; ಭತ್ತ, ಮೆಕ್ಕೆಜೋಳ ಮತ್ತು ಕಬ್ಬು ಪ್ರಮುಖ."),
    ("Tumakuru", "ತುಮಕೂರು", "Central-south district with red sandy loam soils cultivating groundnut, maize, and pulses.", "ಶೇಂಗಾ, ಮೆಕ್ಕೆಜೋಳ ಮತ್ತು ಬೇಳೆಕಾಳುಗಳನ್ನು ಬೆಳೆಯುವ ಕೆಂಪು ಮಣ್ಣಿನ ಜಿಲ್ಲೆ."),
    ("Udupi", "ಉಡುಪಿ", "Coastal high-rainfall district with paddy and summer pulse/vegetable cultivation.", "ಹೆಚ್ಚು ಮಳೆ ಬೀಳುವ ಕರಾವಳಿ ಜಿಲ್ಲೆ; ಭತ್ತ ಮತ್ತು ಬೇಸಿಗೆ ಬೆಳೆಗಳಿಗೆ ಸೂಕ್ತ."),
    ("Uttara Kannada", "ಉತ್ತರ ಕನ್ನಡ", "Coastal and Western Ghats district with high rainfall and paddy cultivation in valleys and coast.", "ಕರಾವಳಿ ಮತ್ತು ಘಟ್ಟ ಪ್ರದೇಶದ ಹೆಚ್ಚು ಮಳೆಯ ಭತ್ತದ ಕೃಷಿ ಜಿಲ್ಲೆ."),
    ("Vijayapura", "ವಿಜಯಪುರ", "Northern dry-zone black-soil district growing gram, bajra, wheat, and maize.", "ಕಪ್ಪು ಮಣ್ಣಿನ ಒಣಭೂಮಿ ಜಿಲ್ಲೆ; ಕಡಲೆ, ಸಜ್ಜೆ, ಗೋಧಿ ಮತ್ತು ಮೆಕ್ಕೆಜೋಳ ಪ್ರಮುಖ."),
    ("Yadgir", "ಯಾದಗಿರಿ", "Krishna-basin district cultivating paddy, cotton, groundnut, and gram.", "ಕೃಷ್ಣಾ ಪಾತ್ರದ ಭತ್ತ, ಹತ್ತಿ, ಶೇಂಗಾ ಮತ್ತು ಕಡಲೆ ಬೆಳೆಯುವ ಜಿಲ್ಲೆ."),
    ("Vijayanagara", "ವಿಜಯನಗರ", "Central-east district with Tungabhadra irrigation and dryland soils cultivating paddy, maize, and cotton.", "ತುಂಗಭದ್ರಾ ನೀರಾವರಿ ಹಾಗೂ ಒಣಭೂಮಿ ಪ್ರದೇಶದಲ್ಲಿ ಭತ್ತ, ಮೆಕ್ಕೆಜೋಳ ಮತ್ತು ಹತ್ತಿ ಬೆಳೆಯುವ ಜಿಲ್ಲೆ."),
]

# Illustrative sample district crop statistics (clearly marked is_sample_data=True).
# Some districts intentionally have no rows yet to demonstrate authentic empty states.
SAMPLE_DISTRICT_STATS = [
    # (district_name, crop_name, season_name, year, area_ha, prod_tonnes, yield_kg_ha)
    ("Dharwad", "Cotton", "Kharif", 2023, 84500, 118300, 1400),
    ("Dharwad", "Soybean", "Kharif", 2023, 62000, 74400, 1200),
    ("Dharwad", "Maize", "Kharif", 2023, 41000, 143500, 3500),
    ("Dharwad", "Gram", "Rabi", 2023, 73000, 58400, 800),
    ("Dharwad", "Wheat", "Rabi", 2023, 28000, 44800, 1600),
    ("Dharwad", "Moong (Green Gram)", "Zaid", 2023, 9500, 5700, 600),
    ("Dharwad", "Cotton", "Kharif", 2022, 81200, 109620, 1350),
    ("Dharwad", "Gram", "Rabi", 2022, 70500, 54990, 780),

    ("Belagavi", "Sugarcane", "Kharif", 2023, 215000, 21500000, 100000),
    ("Belagavi", "Maize", "Kharif", 2023, 128000, 486400, 3800),
    ("Belagavi", "Soybean", "Kharif", 2023, 94000, 122200, 1300),
    ("Belagavi", "Gram", "Rabi", 2023, 68000, 57800, 850),
    ("Belagavi", "Wheat", "Rabi", 2023, 42000, 75600, 1800),

    ("Mysuru", "Rice (Paddy)", "Kharif", 2023, 96000, 336000, 3500),
    ("Mysuru", "Maize", "Kharif", 2023, 54000, 194400, 3600),
    ("Mysuru", "Cotton", "Kharif", 2023, 38000, 53200, 1400),
    ("Mysuru", "Gram", "Rabi", 2023, 18500, 13875, 750),

    ("Mandya", "Sugarcane", "Kharif", 2023, 58000, 6090000, 105000),
    ("Mandya", "Rice (Paddy)", "Kharif", 2023, 74000, 281200, 3800),
    ("Mandya", "Moong (Green Gram)", "Zaid", 2023, 6200, 3720, 600),

    ("Raichur", "Rice (Paddy)", "Kharif", 2023, 142000, 511200, 3600),
    ("Raichur", "Cotton", "Kharif", 2023, 112000, 168000, 1500),
    ("Raichur", "Gram", "Rabi", 2023, 64000, 54400, 850),
    ("Raichur", "Bajra (Pearl Millet)", "Kharif", 2023, 29000, 34800, 1200),

    ("Vijayapura", "Gram", "Rabi", 2023, 165000, 132000, 800),
    ("Vijayapura", "Bajra (Pearl Millet)", "Kharif", 2023, 92000, 110400, 1200),
    ("Vijayapura", "Maize", "Kharif", 2023, 48000, 158400, 3300),
    ("Vijayapura", "Wheat", "Rabi", 2023, 36000, 57600, 1600),

    ("Kalaburagi", "Gram", "Rabi", 2023, 148000, 125800, 850),
    ("Kalaburagi", "Soybean", "Kharif", 2023, 52000, 62400, 1200),
    ("Kalaburagi", "Cotton", "Kharif", 2023, 47000, 63450, 1350),

    ("Tumakuru", "Groundnut", "Kharif", 2023, 86000, 77400, 900),
    ("Tumakuru", "Maize", "Kharif", 2023, 39000, 128700, 3300),
    ("Tumakuru", "Gram", "Rabi", 2023, 14000, 10500, 750),

    ("Davanagere", "Maize", "Kharif", 2023, 118000, 448400, 3800),
    ("Davanagere", "Rice (Paddy)", "Kharif", 2023, 68000, 258400, 3800),
    ("Davanagere", "Cotton", "Kharif", 2023, 29000, 40600, 1400),

    ("Haveri", "Maize", "Kharif", 2023, 132000, 475200, 3600),
    ("Haveri", "Cotton", "Kharif", 2023, 74000, 99900, 1350),
    ("Haveri", "Groundnut", "Kharif", 2023, 21000, 19950, 950),

    ("Shivamogga", "Rice (Paddy)", "Kharif", 2023, 108000, 378000, 3500),
    ("Shivamogga", "Maize", "Kharif", 2023, 46000, 165600, 3600),
    ("Shivamogga", "Sugarcane", "Kharif", 2023, 12000, 1080000, 90000),

    ("Dakshina Kannada", "Rice (Paddy)", "Kharif", 2023, 44000, 136400, 3100),
    ("Dakshina Kannada", "Moong (Green Gram)", "Zaid", 2023, 2800, 1680, 600),

    ("Bagalkote", "Sugarcane", "Kharif", 2023, 98000, 9310000, 95000),
    ("Bagalkote", "Maize", "Kharif", 2023, 76000, 266000, 3500),
    ("Bagalkote", "Gram", "Rabi", 2023, 82000, 65600, 800),
    ("Bagalkote", "Wheat", "Rabi", 2023, 34000, 54400, 1600),

    ("Ballari", "Rice (Paddy)", "Kharif", 2023, 88000, 316800, 3600),
    ("Ballari", "Cotton", "Kharif", 2023, 64000, 92800, 1450),
    ("Ballari", "Maize", "Kharif", 2023, 42000, 147000, 3500),
    ("Ballari", "Gram", "Rabi", 2023, 46000, 36800, 800),

    ("Bengaluru Urban", "Maize", "Kharif", 2023, 8500, 27200, 3200),
    ("Bengaluru Urban", "Groundnut", "Kharif", 2023, 3200, 2880, 900),
    ("Bengaluru Urban", "Cucumber", "Zaid", 2023, 1800, 16200, 9000),

    ("Bengaluru Rural", "Maize", "Kharif", 2023, 24000, 79200, 3300),
    ("Bengaluru Rural", "Groundnut", "Kharif", 2023, 11000, 9900, 900),
    ("Bengaluru Rural", "Moong (Green Gram)", "Zaid", 2023, 2400, 1440, 600),

    ("Bidar", "Soybean", "Kharif", 2023, 142000, 177500, 1250),
    ("Bidar", "Gram", "Rabi", 2023, 96000, 81600, 850),
    ("Bidar", "Sugarcane", "Kharif", 2023, 38000, 3420000, 90000),
    ("Bidar", "Moong (Green Gram)", "Zaid", 2023, 18000, 10800, 600),

    ("Chamarajanagar", "Maize", "Kharif", 2023, 49000, 166600, 3400),
    ("Chamarajanagar", "Groundnut", "Kharif", 2023, 18000, 16200, 900),
    ("Chamarajanagar", "Cotton", "Kharif", 2023, 14000, 18900, 1350),
    ("Chamarajanagar", "Gram", "Rabi", 2023, 12000, 9000, 750),

    ("Chikkaballapur", "Maize", "Kharif", 2023, 44000, 145200, 3300),
    ("Chikkaballapur", "Groundnut", "Kharif", 2023, 36000, 32400, 900),
    ("Chikkaballapur", "Watermelon", "Zaid", 2023, 2600, 46800, 18000),

    ("Chikkamagaluru", "Rice (Paddy)", "Kharif", 2023, 48000, 158400, 3300),
    ("Chikkamagaluru", "Maize", "Kharif", 2023, 34000, 115600, 3400),
    ("Chikkamagaluru", "Gram", "Rabi", 2023, 11000, 8250, 750),

    ("Chitradurga", "Groundnut", "Kharif", 2023, 118000, 106200, 900),
    ("Chitradurga", "Maize", "Kharif", 2023, 62000, 210800, 3400),
    ("Chitradurga", "Cotton", "Kharif", 2023, 28000, 37800, 1350),

    ("Gadag", "Cotton", "Kharif", 2023, 78000, 105300, 1350),
    ("Gadag", "Gram", "Rabi", 2023, 86000, 68800, 800),
    ("Gadag", "Groundnut", "Kharif", 2023, 42000, 37800, 900),
    ("Gadag", "Wheat", "Rabi", 2023, 26000, 40300, 1550),

    ("Hassan", "Maize", "Kharif", 2023, 72000, 252000, 3500),
    ("Hassan", "Rice (Paddy)", "Kharif", 2023, 52000, 176800, 3400),
    ("Hassan", "Groundnut", "Kharif", 2023, 14000, 12600, 900),

    ("Kodagu", "Rice (Paddy)", "Kharif", 2023, 31000, 99200, 3200),
    ("Kodagu", "Maize", "Kharif", 2023, 4200, 13440, 3200),

    ("Kolar", "Groundnut", "Kharif", 2023, 28000, 25200, 900),
    ("Kolar", "Maize", "Kharif", 2023, 19000, 60800, 3200),
    ("Kolar", "Cucumber", "Zaid", 2023, 3200, 28800, 9000),

    ("Koppal", "Rice (Paddy)", "Kharif", 2023, 68000, 244800, 3600),
    ("Koppal", "Bajra (Pearl Millet)", "Kharif", 2023, 44000, 52800, 1200),
    ("Koppal", "Maize", "Kharif", 2023, 38000, 129200, 3400),
    ("Koppal", "Gram", "Rabi", 2023, 48000, 38400, 800),

    ("Ramanagara", "Maize", "Kharif", 2023, 16000, 51200, 3200),
    ("Ramanagara", "Groundnut", "Kharif", 2023, 12000, 10800, 900),
    ("Ramanagara", "Rice (Paddy)", "Kharif", 2023, 9500, 30400, 3200),

    ("Udupi", "Rice (Paddy)", "Kharif", 2023, 38000, 121600, 3200),
    ("Udupi", "Moong (Green Gram)", "Zaid", 2023, 3400, 2040, 600),

    ("Uttara Kannada", "Rice (Paddy)", "Kharif", 2023, 64000, 198400, 3100),
    ("Uttara Kannada", "Maize", "Kharif", 2023, 11000, 36300, 3300),
    ("Uttara Kannada", "Groundnut", "Kharif", 2023, 6500, 6175, 950),

    ("Yadgir", "Rice (Paddy)", "Kharif", 2023, 94000, 338400, 3600),
    ("Yadgir", "Cotton", "Kharif", 2023, 68000, 95200, 1400),
    ("Yadgir", "Gram", "Rabi", 2023, 56000, 44800, 800),
    ("Yadgir", "Groundnut", "Kharif", 2023, 24000, 21600, 900),

    ("Vijayanagara", "Rice (Paddy)", "Kharif", 2023, 54000, 189000, 3500),
    ("Vijayanagara", "Maize", "Kharif", 2023, 48000, 163200, 3400),
    ("Vijayanagara", "Cotton", "Kharif", 2023, 32000, 44800, 1400),
    ("Vijayanagara", "Groundnut", "Kharif", 2023, 22000, 19800, 900),
]


def seed_database(db: Session) -> None:
    """Idempotently populate seasons, soil types, crops, districts, and sample statistics."""
    season_map: dict[str, Season] = {}
    for item in SAMPLE_SEASONS:
        season = db.query(Season).filter(Season.season_name == item["season_name"]).first()
        if not season:
            season = Season(**item)
            db.add(season)
            db.flush()
        else:
            season.name_kn = item["name_kn"]
            season.description = item["description"]
            season.description_kn = item["description_kn"]
        season_map[season.season_name] = season

    soil_map: dict[str, SoilType] = {}
    for item in SAMPLE_SOIL_TYPES:
        soil = db.query(SoilType).filter(SoilType.soil_name == item["soil_name"]).first()
        if not soil:
            soil = SoilType(**item)
            db.add(soil)
            db.flush()
        else:
            soil.name_kn = item["name_kn"]
            soil.description = item["description"]
            soil.description_kn = item["description_kn"]
        soil_map[soil.soil_name] = soil

    crop_map: dict[str, Crop] = {}
    for item in SAMPLE_CROPS:
        crop = db.query(Crop).filter(Crop.crop_name == item["crop_name"]).first()
        if not crop:
            crop = Crop(
                crop_name=item["crop_name"],
                name_kn=item["name_kn"],
                category=item["category"],
                category_kn=item["category_kn"],
                season_id=season_map[item["season"]].id,
                min_rainfall=item["min_rainfall"],
                max_rainfall=item["max_rainfall"],
                water_requirement=item["water_requirement"],
                crop_duration_days=item["crop_duration_days"],
                description=item["description"],
                description_kn=item["description_kn"],
                image_url=item["image_url"],
            )
            db.add(crop)
            db.flush()
            for soil_name in item["soils"]:
                db.add(CropSoil(crop_id=crop.id, soil_type_id=soil_map[soil_name].id))
        else:
            crop.name_kn = item["name_kn"]
            crop.category = item["category"]
            crop.category_kn = item["category_kn"]
            crop.description_kn = item["description_kn"]
        crop_map[crop.crop_name] = crop

    db.flush()

    for item in SAMPLE_CROPS:
        next_name = item["next_crop"]
        crop = crop_map[item["crop_name"]]
        if next_name and next_name in crop_map:
            crop.ideal_next_crop_id = crop_map[next_name].id
        elif next_name is None:
            crop.ideal_next_crop_id = None

    district_map: dict[str, District] = {}
    for name_en, name_kn, desc_en, desc_kn in KARNATAKA_DISTRICTS:
        dist = db.query(District).filter(District.district_name == name_en).first()
        if not dist:
            dist = District(
                district_name=name_en,
                district_name_kn=name_kn,
                state_name="Karnataka",
                description=desc_en,
                description_kn=desc_kn,
            )
            db.add(dist)
            db.flush()
        else:
            dist.district_name_kn = name_kn
            dist.description = desc_en
            dist.description_kn = desc_kn
        district_map[name_en] = dist

    db.flush()

    sample_source = "Illustrative Sample Data (Raitha Mitra AI) — validate with Karnataka DES/APY"
    for d_name, c_name, s_name, year, area, prod, yld in SAMPLE_DISTRICT_STATS:
        dist = district_map.get(d_name)
        crop = crop_map.get(c_name)
        season = season_map.get(s_name)
        if not dist or not crop or not season:
            continue
        exists = (
            db.query(DistrictCropStatistic)
            .filter(
                DistrictCropStatistic.district_id == dist.id,
                DistrictCropStatistic.crop_id == crop.id,
                DistrictCropStatistic.season_id == season.id,
                DistrictCropStatistic.year == year,
            )
            .first()
        )
        if not exists:
            db.add(
                DistrictCropStatistic(
                    district_id=dist.id,
                    crop_id=crop.id,
                    season_id=season.id,
                    year=year,
                    area_hectares=area,
                    production_tonnes=prod,
                    yield_kg_per_hectare=yld,
                    source=sample_source,
                    is_sample_data=True,
                )
            )

    db.commit()


if __name__ == "__main__":
    session = SessionLocal()
    try:
        seed_database(session)
        print("Database seeded successfully with 31 Karnataka districts and bilingual sample data.")
    finally:
        session.close()
