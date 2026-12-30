import React from 'react';
import { AppLanguage } from '../data/bilingualContent';

interface LanguageToggleProps {
  language: AppLanguage;
  onChange: (lang: AppLanguage) => void;
}

export const LanguageToggle: React.FC<LanguageToggleProps> = ({ language, onChange }) => {
  return (
    <div
      role="group"
      aria-label="Explanation language"
      className="inline-flex items-center p-1 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border-soft)] shrink-0"
    >
      <button
        type="button"
        onClick={() => onChange('en')}
        className={`px-3 py-1.5 min-h-[34px] rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
          language === 'en'
            ? 'bg-white text-[var(--color-brand)] shadow-sm'
            : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
        }`}
      >
        English
      </button>
      <button
        type="button"
        onClick={() => onChange('hinglish')}
        className={`px-3 py-1.5 min-h-[34px] rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
          language === 'hinglish'
            ? 'bg-white text-[var(--color-brand)] shadow-sm'
            : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
        }`}
      >
        Hinglish
      </button>
    </div>
  );
};
