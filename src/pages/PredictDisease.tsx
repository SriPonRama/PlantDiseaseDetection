import { usePredictionMutation } from '@/hooks/useBackend';
import { downloadPredictionPdf } from '@/lib/report';
import { Camera, FileDown, ScanSearch, Upload } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useToasts } from '@/context/ToastContext';
import { useTranslation } from 'react-i18next';
import { diseaseImages } from '@/data/diseaseImages';

const severityColors: Record<string, string> = {
  mild: 'bg-emerald-500',
  moderate: 'bg-amber-500',
  severe: 'bg-rose-500',
  healthy: 'bg-brand-600',
};

export default function PredictDisease() {
  const { t } = useTranslation();
  const { pushToast } = useToasts();
  const { loading, error, result, predict } = usePredictionMutation();
  const [preview, setPreview] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const severityLabel = useMemo(() => result?.severity || 'mild', [result]);

  useEffect(() => {
    const stream = cameraStream;
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
    return () => {
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [cameraStream]);

  const handleFile = async (file?: File) => {
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    try {
      await predict(file);
      pushToast({ tone: 'success', title: 'Prediction ready', message: 'Result loaded with medicine and treatment guidance.' });
    } catch {
      pushToast({ tone: 'error', title: 'Prediction failed', message: 'Please try again or check the backend endpoint.' });
    }
  };

  const openCamera = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    setCameraStream(stream);
    setCameraOpen(true);
  };

  const captureFromCamera = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.95));
    if (!blob) return;
    const file = new File([blob], 'captured-leaf.jpg', { type: 'image/jpeg' });
    await handleFile(file);
    cameraStream?.getTracks().forEach((track) => track.stop());
    setCameraOpen(false);
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
      <section className="glass rounded-[2rem] p-6 shadow-lg">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-brand-700">Prediction</p>
            <h1 className="mt-2 text-2xl font-black">Upload or capture a leaf image</h1>
          </div>
          <ScanSearch className="h-6 w-6 text-brand-600" aria-hidden="true" />
        </div>

        <div className="mt-6 flex min-h-[280px] flex-col items-center justify-center rounded-[1.75rem] border-2 border-dashed border-brand-200 bg-brand-50/60 p-6 text-center dark:border-brand-900/50 dark:bg-slate-950/40">
          {preview ? <img src={preview} alt="Leaf preview" className="max-h-72 rounded-3xl object-contain shadow-lg" /> : <p className="max-w-sm text-sm text-slate-600 dark:text-slate-300">Drop an image here or use the action buttons below to analyze a leaf in real time.</p>}
        </div>

        <input ref={fileRef} aria-label="Upload leaf image" type="file" accept="image/*" className="sr-only" onChange={(event) => void handleFile(event.target.files?.[0])} />
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-600 px-4 py-3 font-semibold text-white shadow-soft transition hover:bg-brand-700">
            <Upload className="h-4 w-4" /> {t('actions.uploadImage')}
          </button>
          <button type="button" onClick={() => void openCamera()} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-900 transition hover:border-brand-300 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-100">
            <Camera className="h-4 w-4" /> {t('actions.captureImage')}
          </button>
        </div>
        <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

        {cameraOpen ? (
          <div className="mt-6 rounded-[1.75rem] border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-950/50">
            <video ref={videoRef} autoPlay playsInline className="w-full rounded-3xl bg-black" />
            <div className="mt-4 flex gap-3">
              <button type="button" onClick={() => void captureFromCamera()} className="rounded-2xl bg-brand-600 px-4 py-3 font-semibold text-white shadow-soft">Capture</button>
              <button type="button" onClick={() => { cameraStream?.getTracks().forEach((track) => track.stop()); setCameraOpen(false); }} className="rounded-2xl border border-slate-200 px-4 py-3 font-semibold dark:border-slate-700">Close</button>
            </div>
          </div>
        ) : null}
      </section>

      <section className="space-y-6">
        <article className="glass rounded-[2rem] p-6 shadow-lg">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold">Detected result</h2>
            <button type="button" disabled={!result} onClick={() => result && downloadPredictionPdf(result)} className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950/60">
              <FileDown className="h-4 w-4" /> {t('actions.exportPdf')}
            </button>
          </div>

          {loading ? <p className="mt-6 text-sm text-slate-500">{t('common.loading')}</p> : null}
          {error ? <p className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-100">{error}</p> : null}

          {result ? (
            <div className="mt-6 space-y-5">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-3xl font-black">{result.isHealthy ? 'No Disease Detected' : result.diseaseName || 'Unknown Disease'}</h3>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white ${severityColors[severityLabel] || 'bg-brand-600'}`}>{result.severity}</span>
                </div>
              </div>

              {!result.isHealthy && diseaseImages[result.diseaseName] && diseaseImages[result.diseaseName].length > 0 && (
                <div className="mt-6">
                  <h4 className="mb-4 font-semibold text-slate-700 dark:text-slate-300">Similar diseased plants for reference:</h4>
                  <div className="grid gap-4 md:grid-cols-2">
                    {diseaseImages[result.diseaseName]
                      .slice(0, 2)
                      .map((imageUrl, idx) => (
                        <div key={idx} className="overflow-hidden rounded-[1.5rem] border border-slate-200 dark:border-slate-700">
                          <img src={imageUrl} alt={`Reference ${idx + 1}`} className="h-48 w-full object-cover" onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1599599810694-b3b2b2a89c92?w=300&h=300&fit=crop'; }} />
                        </div>
                      ))}
                  </div>
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <InfoList title={t('common.symptoms')} items={result.symptoms} />
                <InfoList title={t('common.treatmentTips')} items={result.treatmentTips} />
              </div>
            </div>
          ) : (
            <p className="mt-6 text-sm text-slate-500">Results will appear here after the first upload or camera capture.</p>
          )}
        </article>

        <article className="glass rounded-[2rem] p-6 shadow-lg">
          <h2 className="text-xl font-semibold">Medicine recommendations</h2>
          {result ? (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {result.medicines.map((medicine, idx) => (
                <div key={`${medicine.name}-${idx}`} className="overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-950/50">
                  <img 
                    src={medicine.image || 'https://placehold.co/400x200/16a34a/white?text=' + encodeURIComponent(medicine.name)} 
                    alt={medicine.name} 
                    className="h-36 w-full object-cover bg-slate-100" 
                    onError={(e) => {
                      console.error('Image failed to load:', medicine.image);
                      e.currentTarget.src = 'https://placehold.co/400x200/16a34a/white?text=' + encodeURIComponent(medicine.name);
                    }}
                  />
                  <div className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">{medicine.name}</h3>
                        <p className="text-sm text-slate-500">₹{medicine.price}</p>
                      </div>
                    </div>
                    <a href={medicine.buyUrl} target="_blank" rel="noreferrer" className="inline-flex rounded-2xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700">{t('actions.buyNow')}</a>
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="mt-4 text-sm text-slate-500">No medicine data yet.</p>}

          {result ? (
            <div className="mt-6 rounded-[1.5rem] border border-brand-100 bg-brand-50 p-5 dark:border-brand-900/40 dark:bg-brand-950/30">
              <h3 className="font-semibold">Organic alternatives</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-200">
                {result.organicAlternatives.map((item) => <li key={item}>• {item}</li>)}
              </ul>
            </div>
          ) : null}
        </article>
      </section>
    </div>
  );
}

function InfoList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950/40">
      <h4 className="font-semibold">{title}</h4>
      <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
        {items.map((item) => <li key={item}>• {item}</li>)}
      </ul>
    </div>
  );
}
