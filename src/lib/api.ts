import axios from 'axios';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api';
const authTokenKey = 'plant.jwt';

export const getAuthToken = () => localStorage.getItem(authTokenKey);

export const setAuthToken = (token: string | null) => {
  if (token) {
    localStorage.setItem(authTokenKey, token);
    return;
  }
  localStorage.removeItem(authTokenKey);
};

export const api = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config: any) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const unwrap = <T,>(payload: unknown): T => payload as T;

export const authService = {
  login: async (data: { email: string; password: string }) => unwrap(await api.post('/auth/login', data).then((response: any) => response.data)),
  signup: async (data: { name: string; email: string; password: string }) => unwrap(await api.post('/auth/signup', data).then((response: any) => response.data)),
};

export const predictionService = {
  predict: async (formData: FormData) =>
    unwrap(
      await api
        .post('/predict', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
        .then((response: any) => response.data),
    ),
  history: async () => unwrap(await api.get('/history').then((response: any) => response.data)),
};

export const profileService = {
  get: async () => unwrap(await api.get('/profile').then((response: any) => response.data)),
  update: async (payload: FormData | Record<string, unknown>) =>
    unwrap(
      await api
        .put('/profile', payload, {
          headers: payload instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
        })
        .then((response: any) => response.data),
    ),
};

export const medicineService = {
  list: async (disease?: string) =>
    unwrap(
      await api
        .get('/medicines', {
          params: { disease, _: Date.now() },
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            Pragma: 'no-cache',
            Expires: '0',
          },
        })
        .then((r: any) => r.data),
    ),
};

export const commerceService = {
  purchase: async (payload: Record<string, any>) => unwrap(await api.post('/purchase', payload).then((r: any) => r.data)),
  purchases: async () => unwrap(await api.get('/purchases').then((r: any) => r.data)),
};
