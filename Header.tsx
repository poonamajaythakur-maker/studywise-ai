import React from 'react';

export type AppRoute = 'welcome' | 'setup' | 'plan' | 'learn' | 'quiz' | 'progress';

interface HeaderProps {
  route: AppRoute;
  hasPlan: boolean;
  onNavigate: (route: AppRoute) => void;
  onOpenPanic: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  route,
  hasPlan,
  onNavigate,
  onOpenPanic,
}) => {
  const navItems: { id: AppRoute; label: string }[] = [
    { id: 'welcome', label: 'Home' },
    { id: 'setup', label: 'Setup' },
    { id: 'plan', label: 'My Plan' },
    { id: 'learn', label: 'AI Teacher' },
    { id: 'progress', label: 'Progress' },
  ];

  return (
    <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-[var(--color-border-soft)]">
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Single text wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('welcome')}
          className="text-lg font-bold tracking-tight text-[var(--color-ink)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-brand)] rounded"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          StudyWise AI
        </button>

        {/* Zone 2: Clean single-line text links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = route === item.id || (item.id === 'learn' && route === 'quiz');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-brand)] ${
                  isActive
                    ? 'text-[var(--color-brand)] border-[var(--color-brand)]'
                    : 'text-[var(--color-ink-muted)] border-transparent hover:text-[var(--color-ink)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <button
          type="button"
          onClick={hasPlan ? onOpenPanic : () => onNavigate('setup')}
          className={`px-4 py-2 min-h-[38px] rounded-lg text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brand)] ${
            hasPlan
              ? 'bg-[#B45309] hover:bg-[#92400E]'
              : 'bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)]'
          }`}
        >
          {hasPlan ? 'Panic Mode' : 'Start Plan'}
        </button>
      </div>
    </header>
  );
};
