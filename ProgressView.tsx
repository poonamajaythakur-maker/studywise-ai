import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  TrendingUp,
} from 'lucide-react';
import { SAMPLE_CHAPTERS, ScienceBranch } from '../data/scienceData';
import { AppLanguage } from '../data/bilingualContent';
import { LanguageToggle } from './LanguageToggle';

interface ProgressViewProps {
  language: AppLanguage;
  completedChapterIds: string[];
  understoodConceptIds: string[];
  trickyConceptIds: string[];
  quizScores: Record<string, { score: number; total: number }>;
  teachBackDoneIds: string[];
  practiceQuestionsDone: number;
  onChangeLanguage: (lang: AppLanguage) => void;
  onOpenLearn: (chapterId: string) => void;
  onOpenQuiz: (chapterId: string) => void;
  onOpenPlan: () => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  language,
  completedChapterIds,
  understoodConceptIds,
  trickyConceptIds,
  quizScores,
  teachBackDoneIds,
  practiceQuestionsDone,
  onChangeLanguage,
  onOpenLearn,
  onOpenQuiz,
  onOpenPlan,
}) => {
  const isHi = language === 'hinglish';
  const totalChapters = SAMPLE_CHAPTERS.length;

  const completedCount = completedChapterIds.length;
  const understoodSet = new Set([
    ...understoodConceptIds,
    ...Object.entries(quizScores)
      .filter(([, s]) => s.score >= Math.ceil(s.total * 0.67))
      .map(([id]) => id),
  ]);
  const understoodCount = understoodSet.size;

  const needsWorkIds = Array.from(
    new Set([
      ...trickyConceptIds.filter((id) => !completedChapterIds.includes(id)),
      ...Object.entries(quizScores)
        .filter(([, s]) => s.score < Math.ceil(s.total * 0.67))
        .map(([id]) => id),
    ])
  );

  // Compute overall learning progress honestly from real completed work
  const overallPct = Math.min(
    100,
    Math.round(
      ((completedCount + understoodCount * 0.5 + teachBackDoneIds.length * 0.5) /
        (totalChapters * 2)) *
        100
    )
  );

  // Branch breakdown chart data
  const branches: ScienceBranch[] = ['Chemistry', 'Biology', 'Physics'];
  const branchStats = branches.map((branch) => {
    const chs = SAMPLE_CHAPTERS.filter((c) => c.branch === branch);
    const done = chs.filter(
      (c) => completedChapterIds.includes(c.id) || understoodSet.has(c.id)
    ).length;
    const pct = chs.length > 0 ? Math.round((done / chs.length) * 100) : 0;
    return { branch, done, total: chs.length, pct };
  });

  // Ring math
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (overallPct / 100) * circumference;

  const needsWorkChapters = SAMPLE_CHAPTERS.filter((c) => needsWorkIds.includes(c.id));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-sm font-medium text-[var(--color-brand)] mb-1">
            {isHi ? 'Student Progress Tracker' : 'Student Progress Tracker'}
          </p>
          <h1
            className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {isHi ? 'Aapki Seekhne ki Progress' : 'Your Learning Progress'}
          </h1>
        </div>
        <LanguageToggle language={language} onChange={onChangeLanguage} />
      </div>

      {/* Top 4 metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
        <div className="bg-white border border-[var(--color-border-soft)] rounded-2xl p-5">
          <p className="text-xs text-[var(--color-ink-muted)]">
            {isHi ? 'Completed chapters' : 'Completed chapters'}
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)] mt-1 tabular-nums">
            {completedCount}/{totalChapters}
          </p>
        </div>

        <div className="bg-white border border-[var(--color-border-soft)] rounded-2xl p-5">
          <p className="text-xs text-[var(--color-ink-muted)]">
            {isHi ? 'Concepts samajh aaye' : 'Concepts understood'}
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-[var(--color-brand)] mt-1 tabular-nums">
            {understoodCount}
          </p>
        </div>

        <div className="bg-white border border-[var(--color-border-soft)] rounded-2xl p-5">
          <p className="text-xs text-[var(--color-ink-muted)]">
            {isHi ? 'Improvement chahiye' : 'Needs improvement'}
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-[#B45309] mt-1 tabular-nums">
            {needsWorkIds.length}
          </p>
        </div>

        <div className="bg-white border border-[var(--color-border-soft)] rounded-2xl p-5">
          <p className="text-xs text-[var(--color-ink-muted)]">
            {isHi ? 'Practice sawal kiye' : 'Practice questions done'}
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)] mt-1 tabular-nums">
            {practiceQuestionsDone}
          </p>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        {/* Overall Ring Chart */}
        <div className="lg:col-span-5 bg-white border border-[var(--color-border-soft)] rounded-2xl p-6 flex items-center gap-6">
          <div className="relative w-32 h-32 shrink-0">
            <svg viewBox="0 0 128 128" className="w-full h-full -rotate-90" aria-label={`Overall learning progress ${overallPct}%`}>
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="#EDF3EF"
                strokeWidth="12"
              />
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="#0D7A48"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-[var(--color-ink)] tabular-nums">
                {overallPct}%
              </span>
              <span className="text-[11px] text-[var(--color-ink-muted)]">overall</span>
            </div>
          </div>
          <div>
            <h2 className="text-base font-bold text-[var(--color-ink)] mb-1">
              {isHi ? 'Overall Progress' : 'Overall learning progress'}
            </h2>
            <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed mb-3">
              {overallPct === 0
                ? isHi
                  ? 'Pehla chapter AI Teacher se padhkar shuru karo!'
                  : 'Complete your first concept lesson, teach-back, or quiz to see progress grow.'
                : isHi
                ? `Aapne ${teachBackDoneIds.length} teach-back checks bhi complete kiye hain.`
                : `Includes ${teachBackDoneIds.length} teach-back check${teachBackDoneIds.length === 1 ? '' : 's'} and saved chapter mastery.`}
            </p>
            <button
              type="button"
              onClick={onOpenPlan}
              className="text-xs sm:text-sm font-semibold text-[var(--color-brand)] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>{isHi ? 'Study Plan Kholo' : 'Open Study Plan'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Science Branch Progress Bars */}
        <div className="lg:col-span-7 bg-white border border-[var(--color-border-soft)] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-bold text-[var(--color-ink)] inline-flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[var(--color-brand)]" aria-hidden="true" />
              {isHi ? 'Branch-wise Progress' : 'Progress by Science branch'}
            </h2>
            <span className="text-xs text-[var(--color-ink-muted)] tabular-nums">
              {totalChapters} total chapters
            </span>
          </div>

          <div className="space-y-4">
            {branchStats.map((stat) => (
              <div key={stat.branch}>
                <div className="flex items-center justify-between text-sm mb-1.5 tabular-nums">
                  <span className="font-medium text-[var(--color-ink)]">{stat.branch}</span>
                  <span className="text-xs text-[var(--color-ink-muted)]">
                    {stat.done}/{stat.total} chapters · {stat.pct}%
                  </span>
                </div>
                <div className="h-3 rounded-full bg-[var(--color-surface-muted)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--color-brand)] transition-all"
                    style={{ width: `${stat.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Concepts needing improvement */}
      <div className="bg-white border border-[var(--color-border-soft)] rounded-2xl p-6">
        <h2 className="text-base sm:text-lg font-bold text-[var(--color-ink)] mb-1">
          {isHi ? 'Jin chapters par thoda aur focus chahiye' : 'Concepts needing improvement'}
        </h2>
        <p className="text-xs text-[var(--color-ink-muted)] mb-5">
          {isHi
            ? 'Yahan woh chapters dikhte hain jo tricky mark kiye ya quiz mein score kam raha.'
            : 'Automatically lists chapters you marked tricky or scored under 67% on in practice quizzes.'}
        </p>

        {needsWorkChapters.length > 0 ? (
          <div className="divide-y divide-[var(--color-border-soft)]">
            {needsWorkChapters.map((ch) => {
              const score = quizScores[ch.id];
              return (
                <div key={ch.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm sm:text-base font-semibold text-[var(--color-ink)]">
                      Ch {ch.number}: {ch.title}
                    </p>
                    <p className="text-xs text-[var(--color-ink-muted)] mt-0.5 tabular-nums">
                      {ch.branch} · {ch.examImportanceLabel} weight
                      {score ? ` · Last quiz: ${score.score}/${score.total}` : ' · Marked needs practice'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenLearn(ch.id)}
                      className="min-h-[42px] px-4 rounded-xl bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" aria-hidden="true" />
                      <span>{isHi ? 'Alag tarike se seekho' : 'Re-learn'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenQuiz(ch.id)}
                      className="min-h-[42px] px-4 rounded-xl border border-[var(--color-border-soft)] bg-white text-[var(--color-ink)] text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ClipboardCheck className="w-4 h-4 text-[var(--color-brand)]" aria-hidden="true" />
                      <span>Quiz</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-5 rounded-xl bg-[var(--color-brand-soft)]/50 flex items-center gap-3 text-sm text-[var(--color-ink)]">
            <CheckCircle2 className="w-5 h-5 text-[var(--color-brand)] shrink-0" aria-hidden="true" />
            <span>
              {isHi
                ? 'Koi weak chapter flag nahi hua hai! Apna plan follow karte raho ya koi quiz try karo.'
                : 'No weak concepts flagged right now. Follow your study plan or try a chapter quiz to check your understanding.'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
