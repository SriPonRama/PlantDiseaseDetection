import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { ToastProvider } from '@/context/ToastContext';
import { DashboardLayout } from '@/components/DashboardLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { PublicLayout } from '@/components/PublicLayout';
import { ToastViewport } from '@/components/ToastViewport';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { LoaderCircle } from 'lucide-react';

const Landing = lazy(() => import('@/pages/Landing'));
const Login = lazy(() => import('@/pages/Login'));
const Signup = lazy(() => import('@/pages/Signup'));
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const PredictDisease = lazy(() => import('@/pages/PredictDisease'));
const PredictionHistory = lazy(() => import('@/pages/PredictionHistory'));
const Profile = lazy(() => import('@/pages/Profile'));
const Medicines = lazy(() => import('@/pages/Medicines'));
const PurchaseHistory = lazy(() => import('@/pages/PurchaseHistory'));
const About = lazy(() => import('@/pages/About'));
const Contact = lazy(() => import('@/pages/Contact'));

const Loader = () => (
  <div className="flex min-h-[40vh] items-center justify-center text-brand-700">
    <LoaderCircle className="h-6 w-6 animate-spin" aria-hidden="true" />
  </div>
);

const App = () => (
  <ThemeProvider>
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Suspense fallback={<Loader />}>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
              </Route>

              <Route element={<ProtectedRoute />}>
                <Route element={<DashboardLayout />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/predict" element={<PredictDisease />} />
                  <Route path="/history" element={<PredictionHistory />} />
                  <Route path="/medicines" element={<Medicines />} />
                  <Route path="/purchases" element={<PurchaseHistory />} />
                  <Route path="/profile" element={<Profile />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
          <ToastViewport />
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  </ThemeProvider>
);

export default App;
