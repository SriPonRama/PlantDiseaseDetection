import { Leaf, ShieldPlus, Workflow } from 'lucide-react';

export default function About() {
  const blocks = [
    { icon: Leaf, title: 'Plant-first workflow', text: 'Built to help farmers and agronomists inspect leaf images with clear treatment guidance.' },
    { icon: Workflow, title: 'Responsive interface', text: 'Mobile-friendly layout, dashboard shell, and accessible controls designed for real usage.' },
    { icon: ShieldPlus, title: 'API ready', text: 'Axios hooks for auth, prediction, history, and profile endpoints already in place.' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <section className="glass rounded-[2rem] p-8 shadow-lg">
        <h1 className="text-4xl font-black">About the system</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-300">The frontend is designed as a production-ready shell for a plant disease detection product. It supports authentication, multilingual UI, charts, PDF export, camera capture, and backend integration through Axios.</p>
      </section>
      <section className="mt-6 grid gap-4 md:grid-cols-3">
        {blocks.map((block) => {
          const Icon = block.icon;
          return (
            <article key={block.title} className="glass rounded-[1.75rem] p-6 shadow-lg">
              <Icon className="h-6 w-6 text-brand-600" />
              <h2 className="mt-4 text-xl font-semibold">{block.title}</h2>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{block.text}</p>
            </article>
          );
        })}
      </section>
    </div>
  );
}
