export type Severity = 'mild' | 'moderate' | 'severe' | 'healthy';

export interface MedicineItem {
  name: string;
  price: number;
  image: string;
  buyUrl: string;
}

export interface PredictionResult {
  diseaseName: string;
  confidence: number;
  severity: Severity;
  isHealthy: boolean;
  symptoms: string[];
  treatmentTips: string[];
  medicines: MedicineItem[];
  organicAlternatives: string[];
  imageUrl?: string;
  createdAt?: string;
}

export interface HistoryRecord extends PredictionResult {
  id: string;
  date: string;
  thumbnailUrl: string;
}

export interface ProfileData {
  name: string;
  email: string;
  avatarUrl?: string;
}

export interface AuthUser extends ProfileData {
  id?: string;
}
