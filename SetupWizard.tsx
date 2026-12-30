import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Atom,
  Calendar,
  Check,
  Clock,
  FlaskConical,
  Leaf,
  Zap,
} from 'lucide-react';
import {
  SAMPLE_CHAPTERS,
  ScienceBranch,
  TIME_OPTIONS,
  UNDERSTANDING_OPTIONS,
  UnderstandingLevel,
} from '../data/scienceData';
import { AppLanguage } from '../data/bilingualContent';
import {
  PlanMode,
  formatDuration,
  getDaysUntilExam,
} from '../utils/planner';
import { LanguageToggle } from './LanguageToggle';

interface SetupWizardProps {
  studentClass: 'Class 10' | 'Class 9';
  board: 'CBSE' | 'State Board' | 'ICSE';
  examDate: string;
  language: AppLanguage;
  planMode: PlanMode;
  selectedSubject: 'Science' | null;
  availableMinutes: number;
  incompleteIds: string[];
  understandingByChapter: Record<string, UnderstandingLevel>;
  onChangeProfile: (patch: {
    studentClass?: 'Class 10' | 'Class 9';
    board?: 'CBSE' | 'State Board' | 'ICSE';
    examDate?: string;
    language?: AppLanguage;
    planMode?: PlanMode;
  }) => void;
  onSelectSubject: (subject: 'Science') => void;
  onChangeMinutes: (minutes: number) => void;
  onToggleChapter: (chapterId: string) => void;
  onSetAllChapters: (chapterIds: string[]) => void;
  onSetUnderstanding: (chapterId: string, level: UnderstandingLevel) => void;
  onSubmitPlan: () => void;
  onBackHome: () => void;
}

const STEPS = [
  { id: 1, titleEn: 'Student & Subject', titleHi: 'Class & Subject' },
  { id: 2, titleEn: 'Exam Date & Time', titleHi: 'Exam Date & Time' },
  { id: 3, titleEn: 'Syllabus Status', titleHi: 'Bache Chapters' },
  { id: 4, titleEn: 'Understanding', titleHi: 'Kitna Aata Hai?' },
];

export const SetupWizard: React.FC<SetupWizardProps> = ({
  studentClass,
  board,
  examDate,
  language,
  planMode,
  selectedSubject,
  availableMinutes,
  incompleteIds,
  understandingByChapter,
  onChangeProfile,
  onSelectSubject,
  onChangeMinutes,
  onToggleChapter,
  onSetAllChapters,
  onSetUnderstanding,
  onSubmitPlan,
  onBackHome,
}) => {
  const [step, setStep] = useState<number>(1);
  const [branchFilter, setBranchFilter] = useState<'All' | ScienceBranch>('All');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const isHi = language === 'hinglish';

  const daysLeft = getDaysUntilExam(examDate);
  const suggestPanic = (daysLeft !== null && daysLeft <= 2) || availableMinutes <= 90;

  const filteredChapters =
    branchFilter === 'All'
      ? SAMPLE_CHAPTERS
      : SAMPLE_CHAPTERS.filter((c) => c.branch === branchFilter);

  const selectedChapters = SAMPLE_CHAPTERS.filter((c) => incompleteIds.includes(c.id));
  const completedCount = SAMPLE_CHAPTERS.length - incompleteIds.length;

  const getBranchIcon = (branch: ScienceBranch) => {
    if (branch === 'Chemistry') return <FlaskConical className="w-4 h-4" aria-hidden="true" />;
    if (branch === 'Biology') return <Leaf className="w-4 h-4" aria-hidden="true" />;
    return <Zap className="w-4 h-4" aria-hidden="true" />;
  };

  const handleNext = () => {
    setErrorMsg('');
    if (step === 1 && !selectedSubject) {
      setErrorMsg(isHi ? 'Aage badhne ke liye Science select karo.' : 'Please select Science to continue.');
      return;
    }
    if (step === 3 && incompleteIds.length === 0) {
      setErrorMsg(
        isHi
          ? 'Kam se kam 1 incomplete chapter select karo.'
          : 'Please mark at least 1 incomplete chapter to build your study plan.'
      );
      return;
    }
    if (step < 4) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onSubmitPlan();
    }
  };

  const handleBack = () => {
    setErrorMsg('');
    if (step > 1) {
      setStep(step - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onBackHome();
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 pb-24 sm:pb-12">
      {/* Top context strip with language switch */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <p className="text-xs sm:text-sm font-medium text-[var(--color-ink-muted)] tabular-nums">
          {isHi ? `Smart Analysis · Step ${step} / 4` : `Smart Student Analysis · Step ${step} of 4`}
        </p>
        <LanguageToggle language={language} onChange={(l) => onChangeProfile({ language: l })} />
      </div>

      {/* Mobile progress bar */}
      <div className="lg:hidden grid grid-cols-4 gap-2 mb-6">
        {STEPS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              if (s.id <= 3 || incompleteIds.length > 0) {
                setErrorMsg('');
                setStep(s.id);
              }
            }}
            aria-label={`Step ${s.id}`}
            className={`h-2 rounded-full transition-colors cursor-pointer ${
              s.id <= step ? 'bg-[var(--color-brand)]' : 'bg-[var(--color-border-soft)]'
            }`}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop step rail */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-20">
          <ol className="space-y-2">
            {STEPS.map((s) => {
              const isCurrent = s.id === step;
              const isDone = s.id < step;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (s.id <= 3 || incompleteIds.length > 0) {
                        setErrorMsg('');
                        setStep(s.id);
                      }
                    }}
                    className={`w-full text-left px-3.5 py-3 rounded-xl transition-colors flex items-center gap-3 cursor-pointer ${
                      isCurrent
                        ? 'bg-[var(--color-brand-soft)] text-[var(--color-ink)]'
                        : 'hover:bg-[var(--color-surface-muted)] text-[var(--color-ink-muted)]'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-full text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums ${
                        isCurrent || isDone
                          ? 'bg-[var(--color-brand)] text-white'
                          : 'bg-white border border-[var(--color-border-soft)] text-[var(--color-ink-muted)]'
                      }`}
                    >
                      {isDone ? <Check className="w-4 h-4" aria-hidden="true" /> : s.id}
                    </span>
                    <span className="text-sm font-semibold truncate">
                      {isHi ? s.titleHi : s.titleEn}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="mt-6 pt-5 border-t border-[var(--color-border-soft)] space-y-2 text-xs text-[var(--color-ink-muted)]">
            <div className="flex justify-between">
              <span>{isHi ? 'Class / Board' : 'Class & board'}</span>
              <span className="font-medium text-[var(--color-ink)]">
                {studentClass} · {board}
              </span>
            </div>
            <div className="flex justify-between tabular-nums">
              <span>{isHi ? 'Time' : 'Study time'}</span>
              <span className="font-medium text-[var(--color-ink)]">
                {formatDuration(availableMinutes)}
              </span>
            </div>
            <div className="flex justify-between tabular-nums">
              <span>{isHi ? 'Mode' : 'Mode'}</span>
              <span className={`font-medium ${planMode === 'panic' ? 'text-[#B45309]' : 'text-[var(--color-brand)]'}`}>
                {planMode === 'panic' ? 'Panic Mode' : 'Balanced'}
              </span>
            </div>
            <div className="flex justify-between tabular-nums">
              <span>{isHi ? 'Chapters left' : 'Incomplete'}</span>
              <span className="font-medium text-[var(--color-ink)]">
                {incompleteIds.length} / {SAMPLE_CHAPTERS.length}
              </span>
            </div>
          </div>
        </aside>

        {/* Active step content */}
        <section className="lg:col-span-9 bg-white border border-[var(--color-border-soft)] rounded-2xl p-5 sm:p-8">
          {/* STEP 1: Class, Board & Subject */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2
                  className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)] mb-2"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {isHi
                    ? 'Aapki class, board aur subject kya hai?'
                    : 'Tell us only what we need to plan'}
                </h2>
                <p className="text-sm sm:text-base text-[var(--color-ink-muted)]">
                  {isHi
                    ? 'Koi naam, email ya phone number nahi chahiye — aapki privacy safe hai.'
                    : 'No name, phone, or email asked — just your class, board, and subject.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <p className="text-sm font-semibold text-[var(--color-ink)] mb-2.5">
                    {isHi ? 'Class' : 'Class'}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(['Class 10', 'Class 9'] as const).map((cls) => (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => onChangeProfile({ studentClass: cls })}
                        className={`min-h-[48px] px-4 rounded-xl border-2 text-sm font-semibold transition-colors cursor-pointer ${
                          studentClass === cls
                            ? 'border-[var(--color-brand)] bg-[var(--color-brand-soft)] text-[var(--color-ink)]'
                            : 'border-[var(--color-border-soft)] bg-white text-[var(--color-ink-muted)] hover:border-[var(--color-brand)]/40'
                        }`}
                      >
                        {cls}
                      </button>
                    ))}
                  </div>
                  {studentClass === 'Class 9' && (
                    <p className="text-xs text-[#B45309] mt-2">
                      {isHi
                        ? 'Abhi sample chapters Class 10 Science ke hain; Class 9 syllabus jaldi add hoga.'
                        : 'Sample chapters currently use Class 10 Science content.'}
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-sm font-semibold text-[var(--color-ink)] mb-2.5">
                    {isHi ? 'Education Board' : 'Board'}
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {(['CBSE', 'State Board', 'ICSE'] as const).map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => onChangeProfile({ board: b })}
                        className={`min-h-[48px] px-2.5 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                          board === b
                            ? 'border-[var(--color-brand)] bg-[var(--color-brand-soft)] text-[var(--color-ink)]'
                            : 'border-[var(--color-border-soft)] bg-white text-[var(--color-ink-muted)] hover:border-[var(--color-brand)]/40'
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-[var(--color-ink)] mb-2.5">
                  {isHi ? 'Subject select karo' : 'Select subject'}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectSubject('Science')}
                  className={`w-full text-left p-5 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 cursor-pointer ${
                    selectedSubject === 'Science'
                      ? 'border-[var(--color-brand)] bg-[var(--color-brand-soft)]/50'
                      : 'border-[var(--color-border-soft)] bg-white hover:border-[var(--color-brand)]/50'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[var(--color-brand)] text-white flex items-center justify-center shrink-0">
                      <Atom className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[var(--color-ink)]">
                        Science ({studentClass} · {board})
                      </h3>
                      <p className="text-sm text-[var(--color-ink-muted)] mt-0.5">
                        Chemistry · Biology · Physics · 10 sample chapters with AI Teacher & quizzes
                      </p>
                    </div>
                  </div>
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border-2 ${
                      selectedSubject === 'Science'
                        ? 'bg-[var(--color-brand)] border-[var(--color-brand)] text-white'
                        : 'border-[var(--color-border-soft)]'
                    }`}
                  >
                    {selectedSubject === 'Science' && <Check className="w-4 h-4" aria-hidden="true" />}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Exam Date, Time & Mode */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2
                  className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)] mb-2"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {isHi
                    ? 'Exam kab hai aur kitna time hai?'
                    : 'When is your exam and how much time do you have?'}
                </h2>
                <p className="text-sm sm:text-base text-[var(--color-ink-muted)]">
                  {isHi
                    ? 'Time kam ho toh Exam Panic Mode choose karo — hum sirf sabse valuable topics rakhenge.'
                    : 'Short on time? Switch to Exam Panic Mode to skip unnecessary revision and focus on high-yield ideas.'}
                </p>
              </div>

              <div className="p-4 sm:p-5 rounded-xl bg-[var(--color-surface-muted)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <label
                    htmlFor="exam-date-input"
                    className="text-sm font-semibold text-[var(--color-ink)] inline-flex items-center gap-2"
                  >
                    <Calendar className="w-4 h-4 text-[var(--color-brand)]" aria-hidden="true" />
                    {isHi ? 'Exam date (optional)' : 'Exam date (optional)'}
                  </label>
                  <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">
                    {daysLeft !== null
                      ? daysLeft === 0
                        ? isHi
                          ? 'Exam aaj hai — calm aur focused raho.'
                          : 'Exam is today — focus strictly on high-return ideas.'
                        : isHi
                        ? `${daysLeft} din baaki hain.`
                        : `${daysLeft} day${daysLeft === 1 ? '' : 's'} remaining.`
                      : isHi
                      ? 'Agar date pata ho toh choose karo.'
                      : 'Add a date so we can warn when time is tight.'}
                  </p>
                </div>
                <input
                  id="exam-date-input"
                  type="date"
                  value={examDate}
                  onChange={(e) => onChangeProfile({ examDate: e.target.value })}
                  className="min-h-[44px] px-3 py-2 rounded-lg bg-white border border-[var(--color-border-soft)] text-sm text-[var(--color-ink)] cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {TIME_OPTIONS.map((opt) => {
                  const active = availableMinutes === opt.minutes;
                  return (
                    <button
                      key={opt.minutes}
                      type="button"
                      onClick={() => onChangeMinutes(opt.minutes)}
                      className={`min-h-[82px] p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[var(--color-brand)] bg-[var(--color-brand-soft)]/60 text-[var(--color-ink)]'
                          : 'border-[var(--color-border-soft)] bg-white hover:border-[var(--color-brand)]/40 text-[var(--color-ink)]'
                      }`}
                    >
                      <span className="text-lg font-bold block tabular-nums">{opt.label}</span>
                      <span className="text-xs text-[var(--color-ink-muted)] mt-1 block">
                        {opt.note}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="p-5 rounded-xl bg-[var(--color-surface-muted)]">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <label
                    htmlFor="study-time-slider"
                    className="text-sm font-semibold text-[var(--color-ink)] inline-flex items-center gap-2"
                  >
                    <Clock className="w-4 h-4 text-[var(--color-brand)]" aria-hidden="true" />
                    {isHi ? 'Exact time set karo' : 'Custom study time'}
                  </label>
                  <span className="text-base font-bold text-[var(--color-brand)] font-mono tabular-nums">
                    {formatDuration(availableMinutes)}
                  </span>
                </div>
                <input
                  id="study-time-slider"
                  type="range"
                  min={30}
                  max={240}
                  step={15}
                  value={availableMinutes}
                  onChange={(e) => onChangeMinutes(Number(e.target.value))}
                  className="w-full h-2 accent-[var(--color-brand)] cursor-pointer"
                />
                <div className="flex justify-between text-xs text-[var(--color-ink-muted)] mt-2 tabular-nums">
                  <span>30 min</span>
                  <span>2 hr</span>
                  <span>4 hr</span>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-[var(--color-ink)] mb-2.5">
                  {isHi ? 'Plan mode choose karo' : 'Choose planning mode'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => onChangeProfile({ planMode: 'balanced' })}
                    className={`p-4 rounded-xl border-2 text-left transition-colors cursor-pointer ${
                      planMode === 'balanced'
                        ? 'border-[var(--color-brand)] bg-[var(--color-brand-soft)]/50'
                        : 'border-[var(--color-border-soft)] bg-white'
                    }`}
                  >
                    <p className="text-sm font-bold text-[var(--color-ink)]">
                      {isHi ? 'Balanced Smart Plan' : 'Balanced Smart Plan'}
                    </p>
                    <p className="text-xs text-[var(--color-ink-muted)] mt-1">
                      {isHi
                        ? 'Concepts, teach-back aur quiz sabke liye proper time aur breaks.'
                        : 'Deep learning, teach-back checks, and short breaks across your top chapters.'}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onChangeProfile({ planMode: 'panic' })}
                    className={`p-4 rounded-xl border-2 text-left transition-colors cursor-pointer ${
                      planMode === 'panic'
                        ? 'border-[#B45309] bg-[#FEF3C7]/70'
                        : 'border-[var(--color-border-soft)] bg-white'
                    }`}
                  >
                    <p className="text-sm font-bold text-[#92400E] inline-flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4" aria-hidden="true" />
                      {isHi ? 'Exam Panic Mode' : 'Exam Panic Mode'}
                    </p>
                    <p className="text-xs text-[#92400E]/90 mt-1">
                      {isHi
                        ? 'Kam time ke liye emergency mode: already-clear chapters skip, sirf high-gain topics.'
                        : 'Emergency mode: skips already-clear chapters and focuses on maximum gain per minute.'}
                    </p>
                  </button>
                </div>
                {suggestPanic && planMode !== 'panic' && (
                  <p className="text-xs text-[#92400E] mt-2">
                    {isHi
                      ? 'Tip: Aapka time kam hai — Exam Panic Mode aapke liye zyada practical ho sakta hai.'
                      : 'Tip: With limited time, Exam Panic Mode can help you avoid wasting energy on low-return tasks.'}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: Completed & Incomplete Chapters */}
          {step === 3 && (
            <div>
              <h2
                className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)] mb-2"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {isHi
                  ? 'Kaunse chapters bache hue hain?'
                  : 'Mark your incomplete chapters'}
              </h2>
              <p className="text-sm sm:text-base text-[var(--color-ink-muted)] mb-5 tabular-nums">
                {isHi
                  ? `Incomplete: ${incompleteIds.length} · Completed: ${completedCount}`
                  : `Incomplete: ${incompleteIds.length} · Completed: ${completedCount} of ${SAMPLE_CHAPTERS.length}`}
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-1 p-1 bg-[var(--color-surface-muted)] rounded-lg overflow-x-auto">
                  {(['All', 'Chemistry', 'Biology', 'Physics'] as const).map((branch) => (
                    <button
                      key={branch}
                      type="button"
                      onClick={() => setBranchFilter(branch)}
                      className={`px-3 py-2 min-h-[38px] text-xs sm:text-sm font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        branchFilter === branch
                          ? 'bg-white text-[var(--color-ink)] shadow-sm'
                          : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                      }`}
                    >
                      {branch}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3 text-xs sm:text-sm font-medium">
                  <button
                    type="button"
                    onClick={() => onSetAllChapters(SAMPLE_CHAPTERS.map((c) => c.id))}
                    className="text-[var(--color-brand)] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    {isHi ? 'Sab incomplete' : 'Mark all left'}
                  </button>
                  <span className="text-[var(--color-border-soft)]" aria-hidden="true">|</span>
                  <button
                    type="button"
                    onClick={() => onSetAllChapters([])}
                    className="text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    {isHi ? 'Sab clear' : 'Clear all'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredChapters.map((chapter) => {
                  const isIncomplete = incompleteIds.includes(chapter.id);
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      onClick={() => onToggleChapter(chapter.id)}
                      className={`min-h-[76px] p-4 rounded-xl border-2 text-left transition-all flex items-start justify-between gap-3 cursor-pointer ${
                        isIncomplete
                          ? 'border-[var(--color-brand)] bg-[var(--color-brand-soft)]/50'
                          : 'border-[var(--color-border-soft)] bg-white hover:border-[var(--color-brand)]/40'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span
                          className={`mt-0.5 w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 ${
                            isIncomplete
                              ? 'bg-[var(--color-brand)] border-[var(--color-brand)] text-white'
                              : 'border-[var(--color-border-soft)] bg-white'
                          }`}
                        >
                          {isIncomplete && <Check className="w-4 h-4" aria-hidden="true" />}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm sm:text-base font-semibold text-[var(--color-ink)] leading-snug">
                            {chapter.number}. {chapter.title}
                          </p>
                          <p className="text-xs text-[var(--color-ink-muted)] mt-1 flex items-center gap-1.5 flex-wrap">
                            <span className="inline-flex items-center gap-1 text-[var(--color-brand)]">
                              {getBranchIcon(chapter.branch)}
                              {chapter.branch}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{chapter.examImportanceLabel} weight</span>
                            <span aria-hidden="true">·</span>
                            <span>{chapter.difficultyLabel}</span>
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-medium text-[var(--color-ink-muted)] shrink-0">
                        {isIncomplete ? (isHi ? 'Left' : 'Left') : (isHi ? 'Done' : 'Done')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4: Understanding Level */}
          {step === 4 && (
            <div>
              <h2
                className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)] mb-2"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {isHi
                  ? 'Har chapter kitna samajh aata hai?'
                  : 'How well do you understand each chapter?'}
              </h2>
              <p className="text-sm sm:text-base text-[var(--color-ink-muted)] mb-6">
                {isHi
                  ? 'Hamara engine exam weight, difficulty, bache concepts aur expected improvement dekhkar best order banayega.'
                  : 'Our priority engine weighs exam importance, difficulty, remaining concepts, learning time, and expected understanding gain.'}
              </p>

              <div className="divide-y divide-[var(--color-border-soft)]">
                {selectedChapters.map((chapter) => {
                  const currentLevel: UnderstandingLevel =
                    understandingByChapter[chapter.id] || 'medium';
                  return (
                    <div key={chapter.id} className="py-5 first:pt-0 last:pb-0">
                      <div className="mb-3">
                        <p className="text-base font-semibold text-[var(--color-ink)]">
                          {chapter.number}. {chapter.title}
                        </p>
                        <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">
                          {chapter.branch} · {chapter.examImportanceLabel} exam weight · {chapter.difficultyLabel} difficulty · {chapter.keyConcepts.length} core concepts
                        </p>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {UNDERSTANDING_OPTIONS.map((opt) => {
                          const active = currentLevel === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => onSetUnderstanding(chapter.id, opt.id)}
                              className={`min-h-[48px] px-3 py-2.5 rounded-xl border-2 text-center text-sm font-medium transition-all cursor-pointer ${
                                active
                                  ? 'border-[var(--color-brand)] bg-[var(--color-brand)] text-white'
                                  : 'border-[var(--color-border-soft)] bg-white text-[var(--color-ink)] hover:border-[var(--color-brand)]/40'
                              }`}
                            >
                              {opt.shortLabel}
                              <span
                                className={`block text-[11px] font-normal mt-0.5 ${
                                  active ? 'text-white/90' : 'text-[var(--color-ink-muted)]'
                                }`}
                              >
                                {opt.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {errorMsg && (
            <p role="alert" className="mt-5 text-sm font-medium text-[#B91C1C]">
              {errorMsg}
            </p>
          )}

          {/* Desktop footer nav */}
          <div className="hidden sm:flex items-center justify-between gap-4 mt-8 pt-6 border-t border-[var(--color-border-soft)]">
            <button
              type="button"
              onClick={handleBack}
              className="min-h-[48px] px-5 py-2.5 rounded-xl border border-[var(--color-border-soft)] hover:bg-[var(--color-surface-muted)] text-[var(--color-ink)] text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{step === 1 ? 'Home' : 'Back'}</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>
                {step === 4
                  ? planMode === 'panic'
                    ? isHi
                      ? 'Panic Plan Banao'
                      : 'Build Panic Mode Plan'
                    : isHi
                    ? 'Smart Study Plan Banao'
                    : 'Build My Study Plan'
                  : isHi
                  ? 'Aage Badho'
                  : 'Continue'}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>

      {/* Compact mobile thumb-zone bottom bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-[var(--color-border-soft)] px-4 py-2 flex items-center gap-3">
        <button
          type="button"
          onClick={handleBack}
          aria-label={step === 1 ? 'Back to Home' : 'Previous step'}
          className="min-h-[44px] min-w-[44px] px-3.5 rounded-xl border border-[var(--color-border-soft)] text-[var(--color-ink)] inline-flex items-center justify-center shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleNext}
          className="flex-1 min-h-[44px] px-5 rounded-xl bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>
            {step === 4
              ? isHi
                ? 'Plan Banao'
                : 'Create My Plan'
              : isHi
              ? 'Aage Badho'
              : 'Continue'}
          </span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
