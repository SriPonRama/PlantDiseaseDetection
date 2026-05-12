import { useTranslation } from 'react-i18next';
import { Languages } from 'lucide-react';

const languages = [
  { code: 'en', label: 'EN' },
  { code: 'ta', label: 'TA' },
  { code: 'hi', label: 'HI' },
] as const;

export const LanguageSwitcher = () => {
  const { i18n } = useTranslation();

  return (
    <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-3 py-2 text-sm font-medium text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
      <Languages className="h-4 w-4 text-brand-600" aria-hidden="true" />
      <span className="sr-only">Language</span>
      <select
        aria-label="Switch language"
        value={i18n.language}
        onChange={(event) => i18n.changeLanguage(event.target.value)}
        className="cursor-pointer bg-transparent outline-none"
      >
        {languages.map((language) => (
          <option key={language.code} value={language.code}>
            {language.label}
          </option>
        ))}
      </select>
    </label>
  );
};
