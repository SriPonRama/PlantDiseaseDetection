import { useHistoryQuery } from '@/hooks/useBackend';
import { BarChart, Bar, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Activity, AlarmClock, Leaf, TrendingUp } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

const palette = ['#16a34a', '#22c55e', '#4ade80', '#86efac'];

export default function Dashboard() {
  const { t } = useTranslation();
  const { records } = useHistoryQuery();

  const stats = useMemo(() => {
    const total = records.length;
    const diseaseCounts = records.reduce<Record<string, number>>((acc, record) => {
      const key = record.diseaseName;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    const mostCommonDisease = Object.entries(diseaseCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || t('common.noData');

    return {
      total,
      mostCommonDisease,
      recent: records.slice(0, 3),
      chartData: Object.entries(diseaseCounts).map(([name, value]) => ({ name, value })),
    };
  }, [records, t]);

  return (
    <div className="space-y-8">
      <section className="grid gap-4 md:grid-cols-3">
        {[
          { label: t('common.totalPredictions'), value: stats.total, icon: Activity },
          { label: t('common.mostCommonDisease'), value: stats.mostCommonDisease, icon: Leaf },
          { label: 'Model uptime', value: '99.9%', icon: AlarmClock },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.label} className="glass rounded-[1.75rem] p-6 shadow-lg">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{item.label}</p>
                  <p className="mt-3 text-3xl font-black text-slate-950 dark:text-white">{item.value}</p>
                </div>
                <div className="rounded-2xl bg-brand-50 p-3 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <article className="glass rounded-[2rem] p-6 shadow-lg">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold">Recent results</h2>
            <TrendingUp className="h-5 w-5 text-brand-600" />
          </div>
          <div className="mt-6 h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.chartData.length ? stats.chartData : [{ name: 'No data', value: 0 }]}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" />
                <XAxis dataKey="name" stroke="currentColor" />
                <YAxis allowDecimals={false} stroke="currentColor" />
                <Tooltip />
                <Bar dataKey="value" radius={[12, 12, 0, 0]} fill="#16a34a">
                  {stats.chartData.map((entry, index) => (
                    <Cell key={entry.name} fill={palette[index % palette.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="glass rounded-[2rem] p-6 shadow-lg">
          <h2 className="text-xl font-semibold">Disease distribution</h2>
          <div className="mt-6 h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={stats.chartData.length ? stats.chartData : [{ name: 'No data', value: 1 }]} dataKey="value" nameKey="name" innerRadius={75} outerRadius={120} paddingAngle={5}>
                  {(stats.chartData.length ? stats.chartData : [{ name: 'No data', value: 1 }]).map((entry, index) => (
                    <Cell key={entry.name} fill={palette[index % palette.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      <section className="glass rounded-[2rem] p-6 shadow-lg">
        <h2 className="text-xl font-semibold">{t('common.recentResults')}</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {stats.recent.length ? stats.recent.map((record) => (
            <article key={record.id} className="rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-950/50">
              <img src={record.thumbnailUrl} alt={record.diseaseName} className="h-32 w-full rounded-2xl object-cover" />
              <p className="mt-4 text-sm font-medium text-slate-500 dark:text-slate-400">{record.date}</p>
              <h3 className="mt-1 text-lg font-semibold">{record.diseaseName}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{Math.round(record.confidence)}% confidence</p>
            </article>
          )) : <p className="text-sm text-slate-500">{t('common.noData')}</p>}
        </div>
      </section>
    </div>
  );
}
