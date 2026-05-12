import { createMedicineArtwork } from '@/lib/visuals';
import { PredictionResult, Severity } from '@/types';

type DiseaseEntry = Omit<PredictionResult, 'confidence' | 'imageUrl' | 'createdAt' | 'isHealthy'>;

const commonSymptoms = {
  earlyBlight: ['Dark concentric spots on older leaves', 'Yellowing around leaf lesions', 'Leaves drying from the edges'],
  powderyMildew: ['White powdery patches on leaf surfaces', 'Curling leaves', 'Reduced vigor and growth'],
  leafSpot: ['Round brown or black leaf spots', 'Premature leaf drop', 'Irregular lesion borders'],
  bacterialBlight: ['Water-soaked leaf lesions', 'Rapid tissue collapse', 'Stunted new growth'],
  healthy: ['No visible disease symptoms', 'Uniform leaf color', 'Strong turgor and growth'],
};

const catalog: Record<string, DiseaseEntry> = {
  'early blight': {
    diseaseName: 'Early Blight',
    severity: 'moderate',
    symptoms: commonSymptoms.earlyBlight,
    treatmentTips: [
      'Remove infected lower leaves immediately.',
      'Avoid overhead watering to keep foliage dry.',
      'Apply a copper-based fungicide or biofungicide as recommended locally.',
    ],
    medicines: [
      {
        name: 'Copper Oxychloride Spray',
        price: 450,
        image: createMedicineArtwork('Copper Oxychloride', '#16a34a'),
        buyUrl: 'https://www.amazon.in/s?k=copper+oxychloride+spray',
      },
      {
        name: 'Bio Fungicide Mix',
        price: 320,
        image: createMedicineArtwork('Bio Fungicide', '#22c55e'),
        buyUrl: 'https://www.amazon.in/s?k=bio+fungicide',
      },
    ],
    organicAlternatives: ['Neem oil spray', 'Compost tea foliar spray', 'Mulch to reduce splash-back'],
  },
  'powdery mildew': {
    diseaseName: 'Powdery Mildew',
    severity: 'mild',
    symptoms: commonSymptoms.powderyMildew,
    treatmentTips: [
      'Increase airflow between plants.',
      'Use sulfur or potassium bicarbonate sprays where appropriate.',
      'Prune dense canopy growth to reduce humidity.',
    ],
    medicines: [
      {
        name: 'Sulfur Dust',
        price: 280,
        image: createMedicineArtwork('Sulfur Dust', '#65a30d'),
        buyUrl: 'https://www.amazon.in/s?k=sulfur+dust+fungicide',
      },
      {
        name: 'Potassium Bicarbonate Spray',
        price: 390,
        image: createMedicineArtwork('Potassium Bicarbonate', '#84cc16'),
        buyUrl: 'https://www.amazon.in/s?k=potassium+bicarbonate+spray',
      },
    ],
    organicAlternatives: ['Milk spray dilution', 'Neem oil treatment', 'Baking soda foliar wash'],
  },
  'leaf spot': {
    diseaseName: 'Leaf Spot',
    severity: 'mild',
    symptoms: commonSymptoms.leafSpot,
    treatmentTips: [
      'Remove fallen infected leaves from the soil.',
      'Water early in the day and avoid wetting the foliage.',
      'Use preventive fungicide only when pressure is high.',
    ],
    medicines: [
      {
        name: 'Mancozeb Fungicide',
        price: 510,
        image: createMedicineArtwork('Mancozeb', '#16a34a'),
        buyUrl: 'https://www.amazon.in/s?k=mancozeb+fungicide',
      },
      {
        name: 'Neem-Based Control',
        price: 260,
        image: createMedicineArtwork('Neem Control', '#15803d'),
        buyUrl: 'https://www.amazon.in/s?k=neem+fungicide',
      },
    ],
    organicAlternatives: ['Neem extract', 'Garlic and chili spray', 'Copper soap rinse'],
  },
  'bacterial blight': {
    diseaseName: 'Bacterial Blight',
    severity: 'severe',
    symptoms: commonSymptoms.bacterialBlight,
    treatmentTips: [
      'Isolate affected plants to prevent spread.',
      'Disinfect tools after handling infected leaves.',
      'Use recommended bactericide under agronomist guidance.',
    ],
    medicines: [
      {
        name: 'Copper Bactericide',
        price: 610,
        image: createMedicineArtwork('Copper Bactericide', '#166534'),
        buyUrl: 'https://www.amazon.in/s?k=copper+bactericide',
      },
      {
        name: 'Plant Defense Booster',
        price: 470,
        image: createMedicineArtwork('Defense Booster', '#22c55e'),
        buyUrl: 'https://www.amazon.in/s?k=plant+defense+booster',
      },
    ],
    organicAlternatives: ['Neem oil with soap emulsifier', 'Biochar soil amendment', 'Crop rotation'],
  },
  healthy: {
    diseaseName: 'Healthy',
    severity: 'healthy',
    symptoms: commonSymptoms.healthy,
    treatmentTips: [
      'Maintain your current irrigation balance.',
      'Continue routine inspections for early detection.',
      'Use balanced nutrition and avoid excess nitrogen.',
    ],
    medicines: [
      {
        name: 'Growth Tonic',
        price: 340,
        image: createMedicineArtwork('Growth Tonic', '#22c55e'),
        buyUrl: 'https://www.amazon.in/s?k=plant+growth+tonic',
      },
    ],
    organicAlternatives: ['Compost mulch', 'Vermicompost tea', 'Seaweed extract'],
  },
};

const normalize = (value: string) => value.trim().toLowerCase();

export const getDiseaseProfile = (diseaseName?: string | null) => {
  const key = normalize(diseaseName || 'healthy');
  return catalog[key] ?? {
    diseaseName: diseaseName || 'Unknown disease',
    severity: 'moderate' as Severity,
    symptoms: ['Review the image for visible spots, discoloration, or lesions.', 'Re-test with a clearer capture if needed.'],
    treatmentTips: ['Consult an agronomist for field confirmation.', 'Retake the image with better lighting and focus.'],
    medicines: [
      {
        name: 'Universal Plant Care Spray',
        price: 390,
        image: createMedicineArtwork('Plant Care Spray', '#16a34a'),
        buyUrl: 'https://www.amazon.in/s?k=plant+care+spray',
      },
    ],
    organicAlternatives: ['Neem oil spray', 'Bio fungicide', 'Balanced compost feed'],
  };
};

export const enrichPrediction = (prediction: Partial<PredictionResult> & { diseaseName?: string }) => {
  const profile = getDiseaseProfile(prediction.diseaseName);
  return {
    diseaseName: prediction.diseaseName || profile.diseaseName,
    severity: prediction.severity ?? profile.severity,
    confidence: prediction.confidence ?? 0,
    isHealthy: prediction.isHealthy ?? false,
    symptoms: (prediction.symptoms && prediction.symptoms.length > 0) ? prediction.symptoms : profile.symptoms,
    treatmentTips: (prediction.treatmentTips && prediction.treatmentTips.length > 0) ? prediction.treatmentTips : profile.treatmentTips,
    medicines: (prediction.medicines && prediction.medicines.length > 0) ? prediction.medicines : profile.medicines,
    organicAlternatives: (prediction.organicAlternatives && prediction.organicAlternatives.length > 0) ? prediction.organicAlternatives : profile.organicAlternatives,
    imageUrl: prediction.imageUrl,
    createdAt: prediction.createdAt,
  } satisfies PredictionResult;
};
