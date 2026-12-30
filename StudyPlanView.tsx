import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Coffee,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { AppLanguage } from '../data/bilingualContent';
import {
  GeneratedPlan,
  PlanMode,
  formatClockOffset,
  formatDuration,
} from '../utils/planner';
import { LanguageToggle } from './LanguageToggle';

interface StudyPlanViewProps {
  plan: GeneratedPlan;
  studentClass: 'Class 10' | 'Class 9';
  board: 'CBSE' | 'State Board' | 'ICSE';
  language: AppLanguage;
  completedChapterIds: string[];
  quizScores: Record<string, { score: number; total: number }>;
  teachBackDoneIds: string[];
  onChangeLanguage: (lang: AppLanguage) => void;
  onSwitchMode: (mode: PlanMode) => void;
  onToggleComplete: (chapterId: string) => void;
  onOpenLearn: (chapterId: string) => void;
  onOpenQuiz: (chapterId: string) => void;
  onEditSetup: () => void;
  onResetAll: () => void;
}

export const StudyPlanView: React.FC<StudyPlanViewProps> = ({
  plan,
  studentClass,
  board,
  language,
  completedChapterIds,
  quizScores,
  teachBackDoneIds,
  onChangeLanguage,
  onSwitchMode,
  onToggleComplete,
  onOpenLearn,
  onOpenQuiz,
  onEditSetup,
  onResetAll,
}) => {
  const isHi = language === 'hinglish';
  const isPanic = plan.mode === 'panic';
  const studyBlocks = plan.items.filter((i) => i.type === 'study' && i.chapter);
  const completedCount = studyBlocks.filter(
    (b) => b.chapter && completedChapterIds.includes(b.chapter.id)
  ).length;
  const totalScheduledStudyMin = studyBlocks.reduce((acc, b) => acc + b.minutes, 0);
  const totalBreakMin = plan.items
    .filter((i) => i.type === 'break')
    .reduce((acc, b) => acc + b.minutes, 0);
  const progressPct =
    studyBlocks.length > 0 ? Math.round((completedCount / studyBlocks.length) * 100) : 0;

  const firstUnfinished = studyBlocks.find(
    (b) => b.chapter && !completedChapterIds.includes(b.chapter.id)
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      {/* Mode + Language bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div
          role="group"
          aria-label="Study plan mode"
          className="inline-flex items-center p-1 rounded-lg bg-[var(--color-surface-muted)] border border-[var(--color-border-soft)]"
        >
          <button
            type="button"
            onClick={() => onSwitchMode('balanced')}
            className={`px-3 py-1.5 min-h-[36px] rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              !isPanic
                ? 'bg-white text-[var(--color-brand)] shadow-sm'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            {isHi ? 'Balanced Plan' : 'Balanced Plan'}
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('panic')}
            className={`px-3 py-1.5 min-h-[36px] rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              isPanic
                ? 'bg-[#FEF3C7] text-[#92400E] shadow-sm'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Exam Panic Mode</span>
          </button>
        </div>

        <LanguageToggle language={language} onChange={onChangeLanguage} />
      </div>

      {/* Page heading */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className={`text-sm font-medium mb-1 ${isPanic ? 'text-[#B45309]' : 'text-[var(--color-brand)]'}`}>
            {studentClass} · {board} · Science · {isPanic ? 'Emergency Focus Plan' : 'Smart Study Order'}
          </p>
          <h1
            className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {isPanic
              ? isHi
                ? `${formatDuration(plan.totalMinutesScheduled)} Emergency Panic Plan`
                : `${formatDuration(plan.totalMinutesScheduled)} Exam Panic Plan`
              : isHi
              ? `Aapka ${formatDuration(plan.totalMinutesScheduled)} Study Plan`
              : `Your ${formatDuration(plan.totalMinutesScheduled)} Study Plan`}
          </h1>
          <p className="text-sm text-[var(--color-ink-muted)] mt-1.5 max-w-2xl">
            {isPanic
              ? isHi
                ? 'Shant raho. Humne already-clear chapters skip kiye hain taaki aap apna limited time sabse valuable topics par lagao. Marks ya exam questions ki guarantee nahi hoti.'
                : 'Take a breath. We skipped already-clear chapters and avoided unnecessary revision so your limited hours go where they help most. No marks or questions are guaranteed.'
              : isHi
              ? 'Exam weight, understanding gap, bache concepts, difficulty aur expected improvement ke hisaab se order banaya gaya hai. Questions ki guarantee nahi hoti.'
              : 'Prioritised using exam importance, current understanding, remaining concepts, difficulty, time required, and expected improvement. Never guarantees exam questions.'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onEditSetup}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-[var(--color-surface-muted)] border border-[var(--color-border-soft)] text-sm font-medium text-[var(--color-ink)] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            <span>{isHi ? 'Edit Karo' : 'Edit Answers'}</span>
          </button>
          <button
            type="button"
            onClick={onResetAll}
            title="Reset saved data"
            aria-label="Reset saved progress"
            className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl bg-white hover:bg-[var(--color-surface-muted)] border border-[var(--color-border-soft)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
        <div className="bg-white border border-[var(--color-border-soft)] rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-[var(--color-ink-muted)]">
            {isHi ? 'Study time' : 'Study time'}
          </p>
          <p className="text-xl sm:text-2xl font-bold text-[var(--color-ink)] mt-1 tabular-nums">
            {formatDuration(totalScheduledStudyMin)}
          </p>
          <p className="text-xs text-[var(--color-ink-muted)] mt-1 tabular-nums">
            + {totalBreakMin} min breaks
          </p>
        </div>
        <div className="bg-white border border-[var(--color-border-soft)] rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-[var(--color-ink-muted)]">
            {isHi ? 'Aaj ke chapters' : 'Focus chapters'}
          </p>
          <p className="text-xl sm:text-2xl font-bold text-[var(--color-ink)] mt-1 tabular-nums">
            {studyBlocks.length}
          </p>
          <p className="text-xs text-[var(--color-ink-muted)] mt-1 tabular-nums">
            {plan.deferredChapters.length} {isPanic ? 'skipped for now' : 'saved for later'}
          </p>
        </div>
        <div className="bg-white border border-[var(--color-border-soft)] rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-[var(--color-ink-muted)]">
            {isHi ? 'Progress' : 'Plan progress'}
          </p>
          <p className="text-xl sm:text-2xl font-bold text-[var(--color-brand)] mt-1 tabular-nums">
            {completedCount}/{studyBlocks.length}
          </p>
          <div className="h-1.5 w-full rounded-full bg-[var(--color-surface-muted)] mt-2 overflow-hidden">
            <div
              className="h-full bg-[var(--color-brand)] rounded-full transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
        <div className="bg-white border border-[var(--color-border-soft)] rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
          <p className="text-xs text-[var(--color-ink-muted)]">
            {isHi ? 'Agla kadam' : 'Next step'}
          </p>
          {firstUnfinished && firstUnfinished.chapter ? (
            <button
              type="button"
              onClick={() => onOpenLearn(firstUnfinished.chapter!.id)}
              className="mt-1 min-h-[40px] px-3 py-2 rounded-lg bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{isHi ? `Start #${firstUnfinished.order}` : `Start #${firstUnfinished.order}`}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          ) : (
            <p className="text-sm font-semibold text-[var(--color-brand)] inline-flex items-center gap-1.5 mt-1">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              {isHi ? 'Sab done!' : 'All done today'}
            </p>
          )}
        </div>
      </div>

      {/* Main 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-8 space-y-3" aria-label="Recommended study order">
          {plan.items.map((item) => {
            if (item.type === 'break') {
              return (
                <div
                  key={item.id}
                  className="px-4 py-3 rounded-xl bg-[var(--color-surface-muted)] border border-dashed border-[var(--color-border-soft)] flex items-center justify-between gap-3 text-sm text-[var(--color-ink-muted)]"
                >
                  <div className="flex items-center gap-2.5">
                    <Coffee className="w-4 h-4 text-[var(--color-brand)]" aria-hidden="true" />
                    <span className="font-medium text-[var(--color-ink)]">
                      {isHi ? '5-min paani aur stretch break' : 'Short water & breathing break'}
                    </span>
                  </div>
                  <span className="font-mono text-xs tabular-nums whitespace-nowrap">
                    {formatClockOffset(item.startMinute)} – {formatClockOffset(item.endMinute)} ({item.minutes}m)
                  </span>
                </div>
              );
            }

            const chapter = item.chapter!;
            const isDone = completedChapterIds.includes(chapter.id);
            const score = quizScores[chapter.id];
            const didTeachBack = teachBackDoneIds.includes(chapter.id);

            return (
              <article
                key={item.id}
                className={`bg-white border rounded-2xl p-5 sm:p-6 transition-colors ${
                  isDone
                    ? 'border-[var(--color-brand)]/40 bg-[var(--color-brand-soft)]/25'
                    : isPanic && item.order === 1
                    ? 'border-[#F59E0B]/70'
                    : 'border-[var(--color-border-soft)]'
                }`}
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-xl font-bold text-sm flex items-center justify-center shrink-0 tabular-nums ${
                        isDone
                          ? 'bg-[var(--color-brand)] text-white'
                          : isPanic
                          ? 'bg-[#FEF3C7] text-[#92400E]'
                          : 'bg-[var(--color-brand-soft)] text-[var(--color-brand)]'
                      }`}
                    >
                      {isDone ? <Check className="w-5 h-5" aria-hidden="true" /> : item.order}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[var(--color-ink-muted)] tabular-nums">
                        {formatClockOffset(item.startMinute)} – {formatClockOffset(item.endMinute)}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        {item.minutes} min
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className={item.priorityLabel === 'First Focus' ? 'text-[#B45309] font-semibold' : 'text-[var(--color-brand)]'}>
                          {isDone ? (isHi ? 'Done' : 'Completed') : item.expectedGainLabel || item.priorityLabel}
                        </span>
                      </p>
                      <h2
                        className={`text-lg sm:text-xl font-bold mt-0.5 leading-snug ${
                          isDone ? 'text-[var(--color-ink-muted)] line-through decoration-1' : 'text-[var(--color-ink)]'
                        }`}
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        Ch {chapter.number}: {chapter.title}
                      </h2>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleComplete(chapter.id)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isDone
                        ? 'border-[var(--color-brand)] bg-[var(--color-brand-soft)] text-[var(--color-brand)]'
                        : 'border-[var(--color-border-soft)] bg-white text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    {isDone ? (isHi ? 'Done' : 'Done') : (isHi ? 'Mark done' : 'Mark done')}
                  </button>
                </div>

                <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed mb-3">
                  {isHi ? item.reasonHinglish || item.reason : item.reason}
                </p>

                <p className="text-xs text-[var(--color-ink-muted)] mb-4">
                  {chapter.branch}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {chapter.examImportanceLabel} weight
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {chapter.difficultyLabel}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {item.modeLabel}
                  {didTeachBack && (
                    <>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="font-medium text-[var(--color-brand)]">Teach-back done</span>
                    </>
                  )}
                  {score && (
                    <>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="font-medium text-[var(--color-brand)] tabular-nums">
                        Quiz {score.score}/{score.total}
                      </span>
                    </>
                  )}
                </p>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenLearn(chapter.id)}
                    className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" aria-hidden="true" />
                    <span>{isHi ? 'AI Teacher se Padho' : 'Learn with AI Teacher'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenQuiz(chapter.id)}
                    className="min-h-[46px] px-5 py-2.5 rounded-xl bg-white hover:bg-[var(--color-surface-muted)] border border-[var(--color-border-soft)] text-[var(--color-ink)] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <ClipboardCheck className="w-4 h-4 text-[var(--color-brand)]" aria-hidden="true" />
                    <span>{score ? (isHi ? 'Dobara Quiz' : 'Retake Quiz') : (isHi ? 'Quick Quiz' : 'Short Quiz')}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </section>

        {/* Right rail: Priority Engine summary + Deferred / Skipped */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-[var(--color-border-soft)] rounded-2xl p-5">
            <h3 className="text-base font-bold text-[var(--color-ink)] mb-3">
              {isHi ? 'Priority kaise decide hui' : '6-factor priority engine'}
            </h3>
            <ul className="space-y-2 text-sm text-[var(--color-ink-muted)] leading-relaxed">
              <li>{isHi ? '• Exam importance aur weight' : '• Exam importance & weight'}</li>
              <li>{isHi ? '• Aapki current understanding' : '• Current understanding gap'}</li>
              <li>{isHi ? '• Kitne core concepts bache hain' : '• Remaining core concepts'}</li>
              <li>{isHi ? '• Chapter difficulty level' : '• Difficulty level'}</li>
              <li>{isHi ? '• Seekhne mein lagne wala time' : '• Estimated time required'}</li>
              <li>{isHi ? '• Expected improvement per minute' : '• Expected improvement gain'}</li>
            </ul>
          </div>

          {plan.deferredChapters.length > 0 && (
            <div className="bg-white border border-[var(--color-border-soft)] rounded-2xl p-5">
              <h3 className="text-base font-bold text-[var(--color-ink)] mb-1">
                {isPanic
                  ? isHi
                    ? 'Time bachane ke liye skip kiye'
                    : 'Skipped for now to save energy'
                  : isHi
                  ? 'Next session ke liye rakha'
                  : 'Save for next session'}
              </h3>
              <p className="text-xs text-[var(--color-ink-muted)] mb-4">
                {isPanic
                  ? isHi
                    ? 'Forced revision nahi kara rahe. Zaroorat ho toh kabhi bhi open karo.'
                    : 'We do not force revision on topics that give lower return in limited time.'
                  : isHi
                  ? `Yeh chapters ${formatDuration(plan.totalMinutesRequested)} ke baad karo.`
                  : `Kept outside your ${formatDuration(plan.totalMinutesRequested)} block so you stay calm.`}
              </p>
              <ul className="divide-y divide-[var(--color-border-soft)]">
                {plan.deferredChapters.map(({ chapter, reason }) => (
                  <li key={chapter.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--color-ink)] truncate">
                        Ch {chapter.number}. {chapter.title}
                      </p>
                      <p className="text-xs text-[var(--color-ink-muted)] mt-0.5 leading-snug">
                        {reason}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenLearn(chapter.id)}
                      className="text-xs font-semibold text-[var(--color-brand)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Open
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
