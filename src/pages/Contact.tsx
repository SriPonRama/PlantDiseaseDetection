import { Mail, PhoneCall, MapPin } from 'lucide-react';
import type { ComponentType } from 'react';

export default function Contact() {
  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
      <section className="glass rounded-[2rem] p-8 shadow-lg">
        <h1 className="text-4xl font-black">Contact</h1>
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">Reach out for integration support, model updates, or product deployment help.</p>
        <div className="mt-8 space-y-4">
          <ContactLine icon={Mail} label="Email" value="support@plantdisease.ai" />
          <ContactLine icon={PhoneCall} label="Phone" value="+91 98765 43210" />
          <ContactLine icon={MapPin} label="Location" value="Remote / India" />
        </div>
      </section>
      <section className="glass rounded-[2rem] p-8 shadow-lg">
        <h2 className="text-2xl font-semibold">Send a message</h2>
        <form className="mt-6 space-y-4">
          <input aria-label="Your name" placeholder="Your name" className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none dark:border-slate-700 dark:bg-slate-950/50" />
          <input aria-label="Your email" placeholder="Your email" className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none dark:border-slate-700 dark:bg-slate-950/50" />
          <textarea aria-label="Message" rows={6} placeholder="How can we help?" className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none dark:border-slate-700 dark:bg-slate-950/50" />
          <button type="button" className="rounded-2xl bg-brand-600 px-5 py-3 font-semibold text-white shadow-soft">Send Message</button>
        </form>
      </section>
    </div>
  );
}

function ContactLine({ icon: Icon, label, value }: { icon: ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-950/50">
      <Icon className="mt-1 h-5 w-5 text-brand-600" />
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  );
}
