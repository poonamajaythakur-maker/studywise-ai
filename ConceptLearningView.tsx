import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  HelpCircle,
  MessageSquareText,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { ChapterData, SAMPLE_CHAPTERS } from '../data/scienceData';
import { AppLanguage, getOneReadLesson } from '../data/bilingualContent';
import { evaluateTeachBack, TeachBackResult } from '../utils/teachBack';
import { ConceptDiagram } from './ConceptDiagram';
import { LanguageToggle } from './LanguageToggle';

type LearnTab = 'teacher' | 'teachback' | 'notes';
type AltMethod = 'none' | 'analogy' | 'stepByStep' | 'memoryHook';

interface ConceptLearningViewProps {
  chapter: ChapterData;
  language: AppLanguage;
  suggestedMinutes: number;
  isCompleted: boolean;
  isUnderstood: boolean;
  isTricky: boolean;
  onChangeLanguage: (lang: AppLanguage) => void;
  onSelectChapter: (chapterId: string) => void;
  onToggleComplete: (chapterId: string) => void;
  onMarkUnderstandingStatus: (chapterId: string, status: 'understood' | 'tricky') => void;
  onCompleteTeachBack: (chapterId: string, practiceDoneDelta: number) => void;
  onPracticeQuestionRevealed: () => void;
  onStartQuiz: (chapterId: string) => void;
  onBackToPlan: () => void;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const ConceptLearningView: React.FC<ConceptLearningViewProps> = ({
  chapter,
  language,
  suggestedMinutes,
  isCompleted,
  isUnderstood,
  isTricky,
  onChangeLanguage,
  onSelectChapter,
  onToggleComplete,
  onMarkUnderstandingStatus,
  onCompleteTeachBack,
  onPracticeQuestionRevealed,
  onStartQuiz,
  onBackToPlan,
}) => {
  const isHi = language === 'hinglish';
  const [tab, setTab] = useState<LearnTab>('teacher');
  const [altMethod, setAltMethod] = useState<AltMethod>('none');
  const [cardIndex, setCardIndex] = useState(0);
  const [showAll, setShowAll] = useState(false);

  // Focus timer
  const [secondsLeft, setSecondsLeft] = useState(suggestedMinutes * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Teach-back state
  const [teachBackInput, setTeachBackInput] = useState('');
  const [teachBackResult, setTeachBackResult] = useState<TeachBackResult | null>(null);
  const [openAnswers, setOpenAnswers] = useState<Record<string, boolean>>({});

  const lesson = useMemo(() => getOneReadLesson(chapter), [chapter]);

  // Reset per chapter
  useEffect(() => {
    setAltMethod('none');
    setCardIndex(0);
    setShowAll(false);
    setSecondsLeft(suggestedMinutes * 60);
    setTimerRunning(false);
    setTeachBackInput('');
    setTeachBackResult(null);
    setOpenAnswers({});
  }, [chapter.id, suggestedMinutes]);

  // Re-evaluate feedback smoothly if user toggles English <-> Hinglish after submitting
  useEffect(() => {
    if (teachBackResult && teachBackInput.trim()) {
      setTeachBackResult(evaluateTeachBack(teachBackInput, lesson.teachBack, language));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const cycleAltMethod = () => {
    onMarkUnderstandingStatus(chapter.id, 'tricky');
    setAltMethod((current) => {
      if (current === 'none') return 'analogy';
      if (current === 'analogy') return 'stepByStep';
      if (current === 'stepByStep') return 'memoryHook';
      return 'analogy';
    });
  };

  const handleCheckTeachBack = (e: React.FormEvent) => {
    e.preventDefault();
    const res = evaluateTeachBack(teachBackInput, lesson.teachBack, language);
    setTeachBackResult(res);
    onCompleteTeachBack(chapter.id, 1);
  };

  const handleTogglePracticeAnswer = (qId: string) => {
    setOpenAnswers((prev) => {
      const nextOpen = !prev[qId];
      if (nextOpen && prev[qId] === undefined) {
        onPracticeQuestionRevealed();
      }
      return { ...prev, [qId]: nextOpen };
    });
  };

  const concepts = chapter.keyConcepts;
  const activeConcept = concepts[cardIndex] || concepts[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      {/* Top nav + chapter switcher + language toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={onBackToPlan}
          className="self-start min-h-[42px] px-3 py-2 -ml-2 rounded-lg text-sm font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{isHi ? 'Plan par Wapas' : 'Back to My Plan'}</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Choose chapter"
            value={chapter.id}
            onChange={(e) => onSelectChapter(e.target.value)}
            className="min-h-[42px] px-3 py-1.5 rounded-lg bg-white border border-[var(--color-border-soft)] text-sm text-[var(--color-ink)] max-w-[230px] cursor-pointer"
          >
            {SAMPLE_CHAPTERS.map((c) => (
              <option key={c.id} value={c.id}>
                Ch {c.number}: {c.title}
              </option>
            ))}
          </select>
          <LanguageToggle language={language} onChange={onChangeLanguage} />
        </div>
      </div>

      {/* Chapter heading + focus timer */}
      <div className="bg-white border border-[var(--color-border-soft)] rounded-2xl p-5 sm:p-7 mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[var(--color-brand)] mb-1">
              {chapter.branch} · Chapter {chapter.number} · {chapter.examImportanceLabel} weight · {chapter.difficultyLabel}
            </p>
            <h1
              className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)] leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {chapter.title}
            </h1>
            <p className="text-sm text-[var(--color-ink-muted)] mt-1.5 max-w-2xl leading-relaxed">
              {chapter.shortSummary}
            </p>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[var(--color-surface-muted)] shrink-0">
            <div className="pr-2">
              <p className="text-[11px] text-[var(--color-ink-muted)]">Focus timer</p>
              <p className="font-mono text-xl font-bold text-[var(--color-ink)] tabular-nums">
                {formatTimer(secondsLeft)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
              className="min-h-[42px] min-w-[42px] rounded-lg bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              {timerRunning ? <Pause className="w-4 h-4" aria-hidden="true" /> : <Play className="w-4 h-4" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(suggestedMinutes * 60);
              }}
              aria-label="Reset timer"
              className="min-h-[42px] min-w-[42px] rounded-lg bg-white border border-[var(--color-border-soft)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] flex items-center justify-center transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Workspace tabs */}
        <div
          role="tablist"
          aria-label="Learning tools"
          className="mt-6 pt-5 border-t border-[var(--color-border-soft)] flex flex-wrap gap-2"
        >
          {[
            { id: 'teacher' as LearnTab, label: isHi ? 'One-Read AI Teacher' : 'One-Read Teacher', icon: MessageSquareText },
            { id: 'teachback' as LearnTab, label: isHi ? 'Teach-Back Check' : 'Teach-Back Check', icon: HelpCircle },
            { id: 'notes' as LearnTab, label: isHi ? 'Quick Notes & Example' : 'Quick Notes & Example', icon: BookOpen },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[var(--color-brand)] text-white'
                    : 'bg-[var(--color-surface-muted)] text-[var(--color-ink)] hover:bg-[var(--color-border-soft)]/70'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main content area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 space-y-5">
          {/* TAB 1: ONE-READ UNDERSTANDING AI TEACHER */}
          {tab === 'teacher' && (
            <div className="bg-white border border-[var(--color-border-soft)] rounded-2xl p-5 sm:p-7 space-y-5">
              <div>
                <p className="text-xs font-medium text-[var(--color-brand)] mb-1">
                  {isHi ? 'One-Read Teacher · ' : 'One-Read Teacher · '}
                  {lesson.coreTopicTitle[language]}
                </p>
                <h2
                  className="text-xl font-bold text-[var(--color-ink)]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {isHi ? '1. Sahi Exam Definition' : '1. Exam-ready definition'}
                </h2>
                <p className="text-base text-[var(--color-ink)] leading-relaxed mt-2">
                  {lesson.definition[language]}
                </p>
              </div>

              {lesson.difficultTerms.length > 0 && (
                <div className="p-4 rounded-xl bg-[var(--color-surface-muted)] space-y-2">
                  <p className="text-xs font-semibold text-[var(--color-ink)]">
                    {isHi ? 'Mushkil shabdon ka simple matlab' : 'Difficult words in simple brackets'}
                  </p>
                  {lesson.difficultTerms.map((g) => (
                    <p key={g.term} className="text-sm text-[var(--color-ink-muted)] leading-relaxed">
                      <strong className="text-[var(--color-ink)] font-semibold">{g.term}</strong>{' '}
                      ({g.meaning[language]})
                    </p>
                  ))}
                </div>
              )}

              <div>
                <h3 className="text-base font-bold text-[var(--color-ink)] mb-1.5">
                  {isHi ? '2. Rozana bhasha mein samjho' : '2. In everyday language'}
                </h3>
                <p className="text-sm sm:text-base text-[var(--color-ink-muted)] leading-relaxed">
                  {lesson.simpleExplanation[language]}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[var(--color-brand-soft)]/50 border border-[var(--color-brand)]/20">
                <p className="text-xs font-semibold text-[var(--color-brand)] mb-1">
                  {isHi ? '3. Simple Example' : '3. Everyday example'}
                </p>
                <p className="text-sm text-[var(--color-ink)] leading-relaxed">
                  {lesson.everydayExample[language]}
                </p>
              </div>

              {/* Alternative Teaching Method (never repeats the same explanation!) */}
              {altMethod !== 'none' && (
                <div className="p-5 rounded-xl bg-[#FEF3C7]/60 border border-[#F59E0B]/40 space-y-2">
                  <p className="text-xs font-semibold text-[#92400E]">
                    {isHi ? 'Alag tarike se samajhte hain' : 'Another way to understand it'}
                  </p>
                  {altMethod === 'analogy' && (
                    <>
                      <h4 className="text-base font-bold text-[var(--color-ink)]">
                        {lesson.altMethods.analogy.title[language]}
                      </h4>
                      <p className="text-sm text-[var(--color-ink)] leading-relaxed">
                        {lesson.altMethods.analogy.body[language]}
                      </p>
                    </>
                  )}
                  {altMethod === 'stepByStep' && (
                    <>
                      <h4 className="text-base font-bold text-[var(--color-ink)]">
                        {lesson.altMethods.stepByStep.title[language]}
                      </h4>
                      <ol className="list-decimal pl-5 space-y-1.5 text-sm text-[var(--color-ink)]">
                        {lesson.altMethods.stepByStep.steps.map((st, idx) => (
                          <li key={idx}>{st[language]}</li>
                        ))}
                      </ol>
                    </>
                  )}
                  {altMethod === 'memoryHook' && (
                    <>
                      <h4 className="text-base font-bold text-[var(--color-ink)]">
                        {lesson.altMethods.memoryHook.title[language]}
                      </h4>
                      <p className="text-sm text-[var(--color-ink)] leading-relaxed">
                        {lesson.altMethods.memoryHook.body[language]}
                      </p>
                    </>
                  )}
                </div>
              )}

              {/* Understanding confirmation buttons */}
              <div className="pt-4 border-t border-[var(--color-border-soft)] flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onMarkUnderstandingStatus(chapter.id, 'understood');
                    setTab('teachback');
                  }}
                  className="flex-1 min-h-[48px] px-5 py-2.5 rounded-xl bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>{isHi ? 'Samajh aa gaya! Ab Teach-Back' : 'I got it — Try Teach-Back'}</span>
                </button>

                <button
                  type="button"
                  onClick={cycleAltMethod}
                  className="min-h-[48px] px-5 py-2.5 rounded-xl bg-white hover:bg-[#FEF3C7]/70 border border-[var(--color-border-soft)] text-[var(--color-ink)] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4 text-[#B45309]" aria-hidden="true" />
                  <span>
                    {altMethod === 'none'
                      ? isHi
                        ? 'Nahi samjha, alag tarika dikhao'
                        : "Didn't get it — try another way"
                      : isHi
                      ? 'Ek aur tarika dikhao'
                      : 'Show another method'}
                  </span>
                </button>
              </div>
              <p className="text-[11px] text-[var(--color-ink-muted)]">
                {isHi
                  ? 'Yeh NCERT Class 10 Science ke standard facts par based hai aur browser mein privately chalta hai.'
                  : 'Aligned to standard Class 10 Science fundamentals. Runs privately in your browser with no paid API calls.'}
              </p>
            </div>
          )}

          {/* TAB 2: TEACH-BACK LEARNING SYSTEM */}
          {tab === 'teachback' && (
            <div className="space-y-5">
              <div className="bg-white border border-[var(--color-border-soft)] rounded-2xl p-5 sm:p-7">
                <p className="text-xs font-medium text-[var(--color-brand)] mb-1">
                  {isHi ? 'Teach-Back Learning' : 'Teach-Back Learning'}
                </p>
                <h2
                  className="text-xl font-bold text-[var(--color-ink)] mb-2"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {lesson.teachBack.prompt[language]}
                </h2>
                <p className="text-xs text-[var(--color-ink-muted)] mb-4">
                  {lesson.teachBack.starterHint[language]}
                </p>

                <form onSubmit={handleCheckTeachBack} className="space-y-3">
                  <textarea
                    value={teachBackInput}
                    onChange={(e) => setTeachBackInput(e.target.value)}
                    rows={4}
                    placeholder={
                      isHi
                        ? 'Yahan apne shabdon mein 2–3 sentences likho...'
                        : 'Write 2–3 simple sentences in your own words...'
                    }
                    className="w-full p-4 rounded-xl bg-[var(--color-surface-muted)]/60 border border-[var(--color-border-soft)] text-sm sm:text-base text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:outline-2 focus:outline-[var(--color-brand)]"
                  />
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="submit"
                      disabled={!teachBackInput.trim()}
                      className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)] disabled:opacity-40 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>{isHi ? 'Mera Jawab Check Karo' : 'Check My Explanation'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('teacher')}
                      className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[var(--color-border-soft)] text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
                    >
                      {isHi ? 'Concept Dobara Dekho' : 'Re-read Concept'}
                    </button>
                  </div>
                </form>

                {teachBackResult && (
                  <div className="mt-6 pt-6 border-t border-[var(--color-border-soft)] space-y-4">
                    {teachBackResult.uncertaintyNote && (
                      <div className="p-4 rounded-xl bg-[#FEF3C7]/70 border border-[#F59E0B]/40 flex items-start gap-2.5 text-sm text-[#92400E]">
                        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                        <p>{teachBackResult.uncertaintyNote}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-4 rounded-xl bg-[var(--color-brand-soft)]/60 border border-[var(--color-brand)]/20">
                        <p className="text-xs font-bold text-[var(--color-brand)] mb-2">
                          {isHi ? 'Aapne sahi samjha' : 'Understood correctly'}
                        </p>
                        {teachBackResult.understood.length > 0 ? (
                          <ul className="space-y-1 text-sm text-[var(--color-ink)] list-disc pl-4">
                            {teachBackResult.understood.map((u) => (
                              <li key={u}>{u}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-xs text-[var(--color-ink-muted)]">
                            {isHi ? 'Abhi clear keyword match nahi mila.' : 'No exact core points spotted yet.'}
                          </p>
                        )}
                      </div>

                      <div className="p-4 rounded-xl bg-[var(--color-surface-muted)] border border-[var(--color-border-soft)]">
                        <p className="text-xs font-bold text-[var(--color-ink)] mb-2">
                          {isHi ? 'Yeh point miss hua' : 'Important points missing'}
                        </p>
                        {teachBackResult.missing.length > 0 ? (
                          <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--color-ink-muted)] list-disc pl-4">
                            {teachBackResult.missing.map((m) => (
                              <li key={m}>{m}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm font-medium text-[var(--color-brand)]">
                            {isHi ? 'Saare main points cover hue!' : 'All main points covered!'}
                          </p>
                        )}
                      </div>
                    </div>

                    {teachBackResult.misunderstood.length > 0 && (
                      <div className="p-4 rounded-xl bg-[#FEE2E2]/60 border border-[#B91C1C]/30 space-y-1">
                        <p className="text-xs font-bold text-[#B91C1C]">
                          {isHi ? 'Sudhaar ki zaroorat' : 'Possible misunderstanding'}
                        </p>
                        {teachBackResult.misunderstood.map((mis, idx) => (
                          <p key={idx} className="text-sm text-[var(--color-ink)]">
                            <strong>{mis.warning}</strong> {mis.fix}
                          </p>
                        ))}
                      </div>
                    )}

                    <div className="p-4 rounded-xl bg-white border border-[var(--color-border-soft)]">
                      <p className="text-xs font-bold text-[var(--color-brand)] mb-1">
                        {isHi ? 'Sahi aur exam-ready explanation' : 'Corrected explanation'}
                      </p>
                      <p className="text-sm text-[var(--color-ink)] leading-relaxed">
                        {teachBackResult.correctedExplanation}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* 2–3 Exam-style practice questions */}
              <div className="bg-white border border-[var(--color-border-soft)] rounded-2xl p-5 sm:p-6">
                <h3 className="text-base font-bold text-[var(--color-ink)] mb-1">
                  {isHi ? 'Exam-style practice questions' : 'Exam-style practice questions'}
                </h3>
                <p className="text-xs text-[var(--color-ink-muted)] mb-4">
                  {isHi
                    ? 'Practice ke liye useful sawal — exam mein aane ki koi guarantee nahi hai.'
                    : 'Helpful for practice. These questions are never guaranteed to appear in an exam.'}
                </p>

                <div className="divide-y divide-[var(--color-border-soft)]">
                  {lesson.examPractice.map((pq, idx) => {
                    const isOpen = Boolean(openAnswers[pq.id]);
                    return (
                      <div key={pq.id} className="py-4 first:pt-0 last:pb-0">
                        <p className="text-xs text-[var(--color-ink-muted)] mb-1">
                          Q{idx + 1} · {pq.marks}
                        </p>
                        <p className="text-sm sm:text-base font-medium text-[var(--color-ink)] mb-2">
                          {pq.question[language]}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleTogglePracticeAnswer(pq.id)}
                          className="text-xs font-semibold text-[var(--color-brand)] inline-flex items-center gap-1.5 hover:underline cursor-pointer"
                        >
                          {isOpen ? (
                            <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>
                            {isOpen
                              ? isHi
                                ? 'Answer chhupao'
                                : 'Hide sample answer'
                              : isHi
                              ? 'Sample answer dekho'
                              : 'Show sample answer'}
                          </span>
                        </button>
                        {isOpen && (
                          <div className="mt-2.5 p-3.5 rounded-xl bg-[var(--color-surface-muted)] text-sm text-[var(--color-ink)]">
                            {pq.sampleAnswer[language]}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ORIGINAL QUICK NOTES & WORKED EXAMPLE */}
          {tab === 'notes' && (
            <div className="space-y-5">
              <div className="bg-white border border-[var(--color-border-soft)] rounded-2xl p-5 sm:p-7">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-[var(--color-ink)]">
                      Key Concept Notes
                    </h2>
                    <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                      {showAll ? `Showing all ${concepts.length} ideas` : `Idea ${cardIndex + 1} of ${concepts.length}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAll((v) => !v)}
                    className="text-xs sm:text-sm font-medium text-[var(--color-brand)] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    {showAll ? 'One at a time' : 'View all'}
                  </button>
                </div>

                {!showAll ? (
                  <div>
                    <h3 className="text-lg font-bold text-[var(--color-ink)] mb-2">
                      {cardIndex + 1}. {activeConcept.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[var(--color-ink-muted)] leading-relaxed mb-4">
                      {activeConcept.explanation}
                    </p>
                    <div className="p-4 rounded-xl bg-[var(--color-brand-soft)]/60 mb-3">
                      <p className="font-mono text-sm font-semibold text-[var(--color-ink)]">
                        {activeConcept.formulaOrKey}
                      </p>
                    </div>
                    <p className="text-sm text-[var(--color-ink-muted)]">
                      <strong className="text-[var(--color-ink)] font-medium">Example:</strong>{' '}
                      {activeConcept.realLifeExample}
                    </p>

                    <div className="flex items-center justify-between gap-3 mt-6 pt-5 border-t border-[var(--color-border-soft)]">
                      <button
                        type="button"
                        disabled={cardIndex === 0}
                        onClick={() => setCardIndex((i) => Math.max(0, i - 1))}
                        className="min-h-[44px] px-4 rounded-xl border border-[var(--color-border-soft)] text-sm font-medium disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                        <span>Previous</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          cardIndex < concepts.length - 1
                            ? setCardIndex((i) => i + 1)
                            : onStartQuiz(chapter.id)
                        }
                        className="min-h-[44px] px-5 rounded-xl bg-[var(--color-brand)] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>{cardIndex < concepts.length - 1 ? 'Next Idea' : 'Take Quiz'}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--color-border-soft)]">
                    {concepts.map((item, idx) => (
                      <div key={item.title} className="py-4 first:pt-0 last:pb-0">
                        <h3 className="text-sm font-bold text-[var(--color-ink)] mb-1">
                          {idx + 1}. {item.title}
                        </h3>
                        <p className="text-sm text-[var(--color-ink-muted)] mb-1.5">
                          {item.explanation}
                        </p>
                        <p className="font-mono text-xs font-semibold text-[var(--color-brand)]">
                          {item.formulaOrKey}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white border border-[var(--color-border-soft)] rounded-2xl p-5 sm:p-6">
                <h2 className="text-base font-bold text-[var(--color-ink)] mb-2">
                  Quick Solved Example
                </h2>
                <p className="text-sm font-medium text-[var(--color-ink)] mb-3">
                  {chapter.workedExample.prompt}
                </p>
                <ol className="space-y-1.5 text-sm text-[var(--color-ink-muted)] list-decimal pl-5 mb-4">
                  {chapter.workedExample.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
                <div className="p-3.5 rounded-xl bg-[var(--color-surface-muted)] text-sm font-semibold text-[var(--color-ink)]">
                  Answer: <span className="font-mono text-[var(--color-brand)]">{chapter.workedExample.answer}</span>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Right rail: Interactive diagram + Chapter status */}
        <aside className="lg:col-span-5 space-y-5">
          <ConceptDiagram kind={chapter.diagramKind} />

          <div className="bg-white border border-[var(--color-border-soft)] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--color-ink-muted)]">
                {isHi ? 'Current status' : 'Your status'}
              </span>
              <span
                className={`font-semibold ${
                  isUnderstood
                    ? 'text-[var(--color-brand)]'
                    : isTricky
                    ? 'text-[#B45309]'
                    : 'text-[var(--color-ink-muted)]'
                }`}
              >
                {isUnderstood
                  ? isHi
                    ? 'Samajh aa gaya'
                    : 'Understood'
                  : isTricky
                  ? isHi
                    ? 'Practice chahiye'
                    : 'Needs practice'
                  : isHi
                  ? 'Seekh rahe hain'
                  : 'In progress'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onStartQuiz(chapter.id)}
              className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
              <span>{isHi ? '3-Sawal Quick Quiz Lo' : 'Take 3-Question Quiz'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleComplete(chapter.id)}
              className={`w-full min-h-[46px] px-4 py-2 rounded-xl border text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                isCompleted
                  ? 'border-[var(--color-brand)] bg-[var(--color-brand-soft)] text-[var(--color-brand)]'
                  : 'border-[var(--color-border-soft)] bg-white text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]'
              }`}
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>{isCompleted ? (isHi ? 'Chapter Done hai' : 'Marked as Done') : (isHi ? 'Done Mark Karo' : 'Mark Chapter Done')}</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
