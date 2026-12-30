import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ListOrdered,
  MessageSquareText,
} from 'lucide-react';
import { AppLanguage } from '../data/bilingualContent';
import { LanguageToggle } from './LanguageToggle';

interface WelcomeViewProps {
  hasSavedPlan: boolean;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  onStartSetup: () => void;
  onOpenPanic: () => void;
  onOpenPlan: () => void;
}

const HERO_IMAGE_SRC = '/src/assets/images/subject_science_card_1798525647326.jpg';

export const WelcomeView: React.FC<WelcomeViewProps> = ({
  hasSavedPlan,
  language,
  onChangeLanguage,
  onStartSetup,
  onOpenPanic,
  onOpenPlan,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const isHi = language === 'hinglish';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-14 lg:py-16">
      <div className="flex items-center justify-between gap-4 mb-8">
        <p className="text-sm font-medium text-[var(--color-brand)]">
          {isHi
            ? 'Less panic. More progress.'
            : 'Less panic. More progress.'}
        </p>
        <LanguageToggle language={language} onChange={onChangeLanguage} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        {/* Left: Calm, clear welcome copy and primary thumb-friendly CTAs */}
        <div className="lg:col-span-6 flex flex-col justify-center">
          <h1
            className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--color-ink)] leading-[1.12] mb-5"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {isHi ? 'StudyWise AI mein swagat hai' : 'Welcome to StudyWise AI'}
          </h1>
          <p className="text-base sm:text-lg text-[var(--color-ink-muted)] leading-relaxed max-w-xl mb-8">
            {isHi
              ? 'Apni class, board, exam date aur bache hue Science chapters batao. Hum smart study order, ek baar padh kar samajh aane wale concepts, teach-back feedback aur emergency Exam Panic Mode banayenge.'
              : 'Share your class, board, exam date, and remaining Science chapters. Get a smart study order, one-read concept explanations, teach-back feedback, and an honest Exam Panic Mode when time is tight.'}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 sm:items-center mb-4">
            <button
              type="button"
              onClick={onStartSetup}
              className="min-h-[52px] px-6 py-3 rounded-xl bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)] active:scale-[0.99] text-white text-base font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brand)]"
            >
              <span>
                {hasSavedPlan
                  ? isHi
                    ? 'Plan Update Karo'
                    : 'Update My Plan'
                  : isHi
                  ? 'Smart Study Plan Banao'
                  : 'Build My Study Plan'}
              </span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenPanic}
              className="min-h-[52px] px-5 py-3 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#F59E0B]/40 text-[#92400E] text-base font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <AlertCircle className="w-5 h-5" aria-hidden="true" />
              <span>{isHi ? 'Exam Panic Mode' : 'Exam Panic Mode'}</span>
            </button>
          </div>

          {hasSavedPlan && (
            <button
              type="button"
              onClick={onOpenPlan}
              className="self-start text-sm font-semibold text-[var(--color-brand)] hover:underline mb-6 cursor-pointer"
            >
              {isHi ? 'Apna saved study plan dekho →' : 'Open my saved study plan →'}
            </button>
          )}

          <p className="text-xs sm:text-sm text-[var(--color-ink-muted)] leading-relaxed mt-2">
            {isHi
              ? 'Koi login, payment ya personal info nahi chahiye. Sab data aapke browser mein safe rehta hai. Exam questions ya marks ki guarantee nahi di jaati.'
              : 'No login, fees, or paid APIs. Everything stays private inside your browser using sample Class 10 Science data. Study plans never guarantee exam questions or marks.'}
          </p>
        </div>

        {/* Right: Clean editorial Science visual */}
        <div className="lg:col-span-6">
          <div className="relative h-full min-h-[260px] sm:min-h-[340px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-[var(--color-border-soft)] bg-[var(--color-surface-muted)]">
            {!imgFailed ? (
              <img
                src={HERO_IMAGE_SRC}
                alt="Glass prism, fresh green leaf, and laboratory beaker representing Physics, Biology, and Chemistry"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#EDF5F0] to-[#DCECE2]">
                <BookOpen className="w-12 h-12 text-[var(--color-brand)] mb-3" aria-hidden="true" />
                <p className="text-lg font-semibold text-[var(--color-ink)]">Class 10 Science</p>
                <p className="text-sm text-[var(--color-ink-muted)] mt-1">
                  Chemistry · Biology · Physics
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3 core capabilities strip */}
      <div className="mt-12 sm:mt-16 pt-8 border-t border-[var(--color-border-soft)] grid grid-cols-1 sm:grid-cols-3 gap-8">
        <div>
          <div className="w-10 h-10 rounded-lg bg-[var(--color-brand-soft)] text-[var(--color-brand)] flex items-center justify-center mb-3">
            <ListOrdered className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-[var(--color-ink)] mb-1">
            {isHi ? '01. Smart Priority Engine' : '01. Smart Priority Engine'}
          </h2>
          <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed">
            {isHi
              ? 'Exam weight, difficulty, bache hue concepts aur expected improvement ke hisaab se best study order.'
              : 'Ranks chapters by exam importance, difficulty, remaining concepts, learning time, and expected understanding gain.'}
          </p>
        </div>

        <div>
          <div className="w-10 h-10 rounded-lg bg-[var(--color-brand-soft)] text-[var(--color-brand)] flex items-center justify-center mb-3">
            <MessageSquareText className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-[var(--color-ink)] mb-1">
            {isHi ? '02. One-Read AI Teacher' : '02. One-Read AI Teacher'}
          </h2>
          <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed">
            {isHi
              ? 'Sahi definition, mushkil shabdon ka simple matlab, alag-alag samjhane ke tarike English ya Hinglish mein.'
              : 'Exam-accurate definitions with simple bracket meanings and new teaching methods if a concept feels confusing.'}
          </p>
        </div>

        <div>
          <div className="w-10 h-10 rounded-lg bg-[var(--color-brand-soft)] text-[var(--color-brand)] flex items-center justify-center mb-3">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-[var(--color-ink)] mb-1">
            {isHi ? '03. Teach-Back & Progress' : '03. Teach-Back & Progress'}
          </h2>
          <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed">
            {isHi
              ? 'Apne shabdon mein samjhao, turant dekho kya sahi hai, kya miss hua, aur progress dashboard par growth track karo.'
              : 'Explain concepts back in your own words, spot misunderstandings early, and track mastery across Science.'}
          </p>
        </div>
      </div>
    </div>
  );
};
