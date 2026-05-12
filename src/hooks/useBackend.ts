import { predictionService, profileService } from '@/lib/api';
import { enrichPrediction } from '@/data/diseaseCatalog';
import { HistoryRecord, PredictionResult, ProfileData } from '@/types';
import { useCallback, useEffect, useState } from 'react';

const parseRecords = (payload: unknown): HistoryRecord[] => {
  if (Array.isArray(payload)) {
    return payload as HistoryRecord[];
  }

  const data = payload as { items?: HistoryRecord[]; history?: HistoryRecord[]; records?: HistoryRecord[] };
  return data.items || data.history || data.records || [];
};

export const useHistoryQuery = () => {
  const [records, setRecords] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await predictionService.history();
      setRecords(parseRecords(response));
    } catch (queryError) {
      setError(queryError instanceof Error ? queryError.message : 'Failed to load history');
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { records, loading, error, refetch: load };
};

export const usePredictionMutation = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(null);

  const predict = useCallback(async (imageFile: File) => {
    try {
      setLoading(true);
      setError(null);
      const formData = new FormData();
      formData.append('file', imageFile);
      const response = await predictionService.predict(formData);
      const payload = response as any;
      
      console.log('Backend response:', payload);
      console.log('Medicines from backend:', payload.medicines);
      
      // Map backend response to frontend format
      const normalized: PredictionResult = {
        diseaseName: payload.disease_name || payload.diseaseName || 'Unknown',
        confidence: payload.confidence || 0,
        severity: payload.severity || 'moderate',
        isHealthy: payload.is_healthy || payload.isHealthy || false,
        symptoms: payload.symptoms || [],
        treatmentTips: payload.treatment_tips || payload.treatmentTips || [],
        medicines: (payload.medicines || []).map((m: any) => {
          console.log('Mapping medicine:', m);
          return {
            name: m.name,
            price: m.price,
            image: m.image_url || m.image || 'https://via.placeholder.com/200',
            buyUrl: m.buy_link || m.buyUrl || '#',
          };
        }),
        organicAlternatives: payload.organic_alternatives || payload.organicAlternatives || [],
        imageUrl: payload.imageUrl,
        createdAt: payload.created_at || payload.createdAt,
      };
      
      console.log('Normalized result:', normalized);
      console.log('Medicines after mapping:', normalized.medicines);
      
      // Enrich with fallback data if needed
      const enriched = enrichPrediction(normalized);
      setResult(enriched);
      return enriched;
    } catch (queryError) {
      const message = queryError instanceof Error ? queryError.message : 'Prediction failed';
      setError(message);
      throw queryError;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, result, predict, setResult };
};

export const useProfileQuery = () => {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await profileService.get();
      const data = response as { profile?: ProfileData; user?: ProfileData; account?: ProfileData } & ProfileData;
      setProfile(data.profile || data.user || data.account || data);
    } catch (queryError) {
      setError(queryError instanceof Error ? queryError.message : 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const update = useCallback(async (payload: FormData | Record<string, unknown>) => profileService.update(payload), []);

  return { profile, loading, error, refetch: load, update, setProfile };
};
