import { useHistoryQuery } from '@/hooks/useBackend';
import { downloadPredictionPdf } from '@/lib/report';
import { CalendarDays, Download, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function PredictionHistory() {
  const { t } = useTranslation();
  const { records, loading } = useHistoryQuery();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(() => {
    const query = search.toLowerCase();
    return records.filter((record) => {
      const matchesSearch = [record.diseaseName, record.date].some((value) => value && String(value).toLowerCase().includes(query));
      const matchesFilter = filter === 'all' || record.severity === filter;
      return matchesSearch && matchesFilter;
    });
  }, [records, search, filter]);

  return (
    <div className="space-y-6">
      <section className="glass rounded-[2rem] p-6 shadow-lg">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-brand-700">History</p>
            <h1 className="mt-2 text-2xl font-black">Prediction history</h1>
          </div>
          <button type="button" disabled={!filtered.length} onClick={() => filtered[0] && downloadPredictionPdf(filtered[0], 'latest-prediction-report.pdf')} className="inline-flex items-center gap-2 rounded-2xl bg-brand-600 px-4 py-3 font-semibold text-white shadow-soft disabled:cursor-not-allowed disabled:opacity-50">
            <Download className="h-4 w-4" /> {t('actions.exportPdf')}
          </button>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-[1fr_220px]">
          <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-950/50">
            <Search className="h-4 w-4 text-brand-600" />
            <input aria-label="Search history" value={search} onChange={(event) => setSearch(event.target.value)} className="w-full bg-transparent outline-none" placeholder={t('common.search')} />
          </label>
          <select aria-label="Filter predictions" value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-950/50">
            <option value="all">All severities</option>
            <option value="mild">Mild</option>
            <option value="moderate">Moderate</option>
            <option value="severe">Severe</option>
            <option value="healthy">Healthy</option>
          </select>
        </div>
      </section>

      <section className="grid gap-4">
        {loading ? <p className="text-sm text-slate-500">{t('common.loading')}</p> : null}
        {filtered.length ? filtered.map((record) => (
          <article key={record.id} className="glass grid gap-4 rounded-[1.75rem] p-5 shadow-lg md:grid-cols-[120px_1fr_auto] md:items-center">
            <img src={record.thumbnailUrl} alt={record.diseaseName} className="h-28 w-full rounded-2xl object-cover md:h-24" />
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-semibold">{record.diseaseName}</h2>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-brand-700 dark:bg-brand-950/40 dark:text-brand-300">{record.severity}</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4" /> {record.date}</span>
                <span>{Math.round(record.confidence)}% confidence</span>
              </div>
            </div>
            <button type="button" onClick={() => downloadPredictionPdf(record)} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold dark:border-slate-700 dark:bg-slate-950/50">
              <Download className="h-4 w-4" /> PDF
            </button>
          </article>
        )) : !loading ? <p className="text-sm text-slate-500">{t('common.noData')}</p> : null}
      </section>
    </div>
  );
}
