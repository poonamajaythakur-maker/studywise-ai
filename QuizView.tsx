import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { ChapterData, SAMPLE_CHAPTERS } from '../data/scienceData';

interface QuizViewProps {
  chapter: ChapterData;
  nextChapterId: string | null;
  onSelectChapter: (chapterId: string) => void;
  onSaveScore: (chapterId: string, score: number, total: number) => void;
  onOpenLearn: (chapterId: string) => void;
  onBackToPlan: () => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  chapter,
  nextChapterId,
  onSelectChapter,
  onSaveScore,
  onOpenLearn,
  onBackToPlan,
}) => {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setQuestionIndex(0);
    setSelectedOption(null);
    setAnswers([]);
    setFinished(false);
  }, [chapter.id]);

  const questions = chapter.quiz;
  const currentQ = questions[questionIndex];
  const hasAnswered = selectedOption !== null;
  const isCorrect = hasAnswered && selectedOption === currentQ.correctIndex;

  const finalScore = answers.reduce((acc, chosen, idx) => {
    return acc + (chosen === questions[idx].correctIndex ? 1 : 0);
  }, 0);

  const handleChoose = (optIdx: number) => {
    if (hasAnswered) return;
    setSelectedOption(optIdx);
  };

  const handleNext = () => {
    if (selectedOption === null) return;
    const updatedAnswers = [...answers, selectedOption];
    setAnswers(updatedAnswers);

    if (questionIndex < questions.length - 1) {
      setQuestionIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      const score = updatedAnswers.reduce(
        (acc, chosen, idx) => acc + (chosen === questions[idx].correctIndex ? 1 : 0),
        0
      );
      onSaveScore(chapter.id, score, questions.length);
      setFinished(true);
    }
  };

  const handleRetry = () => {
    setQuestionIndex(0);
    setSelectedOption(null);
    setAnswers([]);
    setFinished(false);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      {/* Top nav row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={onBackToPlan}
          className="self-start min-h-[42px] px-3 py-2 -ml-2 rounded-lg text-sm font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to My Plan</span>
        </button>

        <select
          aria-label="Choose quiz chapter"
          value={chapter.id}
          onChange={(e) => onSelectChapter(e.target.value)}
          className="min-h-[42px] px-3 py-1.5 rounded-lg bg-white border border-[var(--color-border-soft)] text-sm text-[var(--color-ink)] max-w-[260px] cursor-pointer"
        >
          {SAMPLE_CHAPTERS.map((c) => (
            <option key={c.id} value={c.id}>
              Ch {c.number}: {c.title}
            </option>
          ))}
        </select>
      </div>

      {!finished ? (
        <div className="bg-white border border-[var(--color-border-soft)] rounded-2xl p-5 sm:p-8">
          <div className="flex items-center justify-between text-xs font-medium text-[var(--color-ink-muted)] mb-2 tabular-nums">
            <span>
              Ch {chapter.number} · {chapter.title}
            </span>
            <span>
              Question {questionIndex + 1} of {questions.length}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-6">
            {questions.map((q, idx) => (
              <div
                key={q.id}
                className={`h-1.5 rounded-full ${
                  idx <= questionIndex ? 'bg-[var(--color-brand)]' : 'bg-[var(--color-border-soft)]'
                }`}
              />
            ))}
          </div>

          <h1
            className="text-xl sm:text-2xl font-bold text-[var(--color-ink)] leading-snug mb-6"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {currentQ.question}
          </h1>

          <div className="space-y-3 mb-6">
            {currentQ.options.map((opt, idx) => {
              let optionStyle =
                'border-[var(--color-border-soft)] bg-white hover:border-[var(--color-brand)]/60 text-[var(--color-ink)]';
              let icon = null;

              if (hasAnswered) {
                if (idx === currentQ.correctIndex) {
                  optionStyle =
                    'border-[var(--color-brand)] bg-[var(--color-brand-soft)] text-[var(--color-ink)]';
                  icon = <CheckCircle2 className="w-5 h-5 text-[var(--color-brand)] shrink-0" aria-hidden="true" />;
                } else if (idx === selectedOption) {
                  optionStyle = 'border-[#B91C1C] bg-[#FEE2E2]/60 text-[var(--color-ink)]';
                  icon = <XCircle className="w-5 h-5 text-[#B91C1C] shrink-0" aria-hidden="true" />;
                } else {
                  optionStyle =
                    'border-[var(--color-border-soft)] bg-[var(--color-surface-muted)]/40 text-[var(--color-ink-muted)]';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleChoose(idx)}
                  disabled={hasAnswered}
                  className={`w-full min-h-[54px] px-4 py-3.5 rounded-xl border-2 text-left text-sm sm:text-base font-medium flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:cursor-default ${optionStyle}`}
                >
                  <span>{opt}</span>
                  {icon}
                </button>
              );
            })}
          </div>

          {hasAnswered && (
            <div className="p-4 rounded-xl bg-[var(--color-surface-muted)] mb-6">
              <p
                className={`text-sm font-bold mb-1 ${
                  isCorrect ? 'text-[var(--color-brand)]' : 'text-[#B91C1C]'
                }`}
              >
                {isCorrect ? 'Correct! Nice work.' : 'Not quite right.'}
              </p>
              <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed">
                {currentQ.explanation}
              </p>
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onOpenLearn(chapter.id)}
              className="min-h-[46px] px-4 py-2 rounded-xl border border-[var(--color-border-soft)] text-sm font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Review Notes</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={!hasAnswered}
              className="min-h-[46px] px-6 py-2 rounded-xl bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)] disabled:opacity-40 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <span>
                {questionIndex < questions.length - 1 ? 'Next Question' : 'See My Result'}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[var(--color-border-soft)] rounded-2xl p-6 sm:p-10 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[var(--color-brand-soft)] text-[var(--color-brand)] flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
          </div>
          <p className="text-sm font-medium text-[var(--color-brand)] mb-1">
            Understanding Check Complete
          </p>
          <h1
            className="text-3xl sm:text-4xl font-bold text-[var(--color-ink)] mb-2 tabular-nums"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {finalScore} out of {questions.length}
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-ink-muted)] max-w-md mx-auto mb-8 leading-relaxed">
            {finalScore === questions.length
              ? 'Great grasp of the core ideas! We marked this chapter done in your study plan.'
              : finalScore >= 2
              ? 'Good progress! Take one quick glance at the concept card for the question you missed.'
              : 'That is totally okay — learning takes a try or two. Re-read the simple concept cards and test again.'}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={handleRetry}
              className="min-h-[48px] px-5 py-2.5 rounded-xl border border-[var(--color-border-soft)] hover:bg-[var(--color-surface-muted)] text-[var(--color-ink)] text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Try Again</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenLearn(chapter.id)}
              className="min-h-[48px] px-5 py-2.5 rounded-xl border border-[var(--color-border-soft)] hover:bg-[var(--color-surface-muted)] text-[var(--color-ink)] text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[var(--color-brand)]" aria-hidden="true" />
              <span>Review Concepts</span>
            </button>

            {nextChapterId ? (
              <button
                type="button"
                onClick={() => onOpenLearn(nextChapterId)}
                className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Next Chapter</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onBackToPlan}
                className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Back to My Plan</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
