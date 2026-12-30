/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Header, AppRoute } from './components/Header';
import { WelcomeView } from './components/WelcomeView';
import { SetupWizard } from './components/SetupWizard';
import { StudyPlanView } from './components/StudyPlanView';
import { ConceptLearningView } from './components/ConceptLearningView';
import { QuizView } from './components/QuizView';
import { ProgressView } from './components/ProgressView';
import { SAMPLE_CHAPTERS, UnderstandingLevel } from './data/scienceData';
import { AppLanguage } from './data/bilingualContent';
import {
  DEFAULT_STATE,
  PlanMode,
  SavedState,
  buildStudyPlan,
  clearSavedState,
  loadSavedState,
  saveState,
} from './utils/planner';

export default function App() {
  const [state, setState] = useState<SavedState>(() => loadSavedState());
  const [route, setRoute] = useState<AppRoute>('welcome');
  const [activeChapterId, setActiveChapterId] = useState<string>(
    SAMPLE_CHAPTERS[0].id
  );
  const [showResetNotice, setShowResetNotice] = useState(false);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const navigate = (nextRoute: AppRoute) => {
    if (nextRoute === 'plan' && !state.plan) {
      const generated = buildStudyPlan(
        state.availableMinutes,
        state.incompleteIds.length > 0 ? state.incompleteIds : DEFAULT_STATE.incompleteIds,
        state.understandingByChapter,
        state.planMode
      );
      setState((prev) => ({ ...prev, plan: generated }));
      const firstChapter = generated.items.find((i) => i.type === 'study' && i.chapter)?.chapter;
      if (firstChapter) setActiveChapterId(firstChapter.id);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPanic = () => {
    const panicMinutes = Math.min(state.availableMinutes, 120);
    const chosenIds =
      state.incompleteIds.length > 0 ? state.incompleteIds : DEFAULT_STATE.incompleteIds;
    const panicPlan = buildStudyPlan(
      panicMinutes,
      chosenIds,
      state.understandingByChapter,
      'panic'
    );
    setState((prev) => ({
      ...prev,
      planMode: 'panic',
      availableMinutes: panicMinutes,
      incompleteIds: chosenIds,
      plan: panicPlan,
    }));
    const firstChapter = panicPlan.items.find((i) => i.type === 'study' && i.chapter)?.chapter;
    if (firstChapter) setActiveChapterId(firstChapter.id);
    setRoute('plan');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchPlanMode = (mode: PlanMode) => {
    const chosenIds =
      state.incompleteIds.length > 0 ? state.incompleteIds : DEFAULT_STATE.incompleteIds;
    const rebuilt = buildStudyPlan(
      state.availableMinutes,
      chosenIds,
      state.understandingByChapter,
      mode
    );
    setState((prev) => ({
      ...prev,
      planMode: mode,
      plan: rebuilt,
    }));
  };

  const handleChangeLanguage = (language: AppLanguage) => {
    setState((prev) => ({ ...prev, language }));
  };

  const handleChangeProfile = (patch: {
    studentClass?: 'Class 10' | 'Class 9';
    board?: 'CBSE' | 'State Board' | 'ICSE';
    examDate?: string;
    language?: AppLanguage;
    planMode?: PlanMode;
  }) => {
    setState((prev) => ({ ...prev, ...patch }));
  };

  const handleSelectSubject = (subject: 'Science') => {
    setState((prev) => ({ ...prev, selectedSubject: subject }));
  };

  const handleChangeMinutes = (minutes: number) => {
    setState((prev) => ({ ...prev, availableMinutes: minutes }));
  };

  const handleToggleChapter = (chapterId: string) => {
    setState((prev) => {
      const exists = prev.incompleteIds.includes(chapterId);
      const incompleteIds = exists
        ? prev.incompleteIds.filter((id) => id !== chapterId)
        : [...prev.incompleteIds, chapterId];
      const understandingByChapter = { ...prev.understandingByChapter };
      if (!exists && !understandingByChapter[chapterId]) {
        understandingByChapter[chapterId] = 'medium';
      }
      return { ...prev, incompleteIds, understandingByChapter };
    });
  };

  const handleSetAllChapters = (chapterIds: string[]) => {
    setState((prev) => {
      const understandingByChapter = { ...prev.understandingByChapter };
      chapterIds.forEach((id) => {
        if (!understandingByChapter[id]) understandingByChapter[id] = 'medium';
      });
      return { ...prev, incompleteIds: chapterIds, understandingByChapter };
    });
  };

  const handleSetUnderstanding = (chapterId: string, level: UnderstandingLevel) => {
    setState((prev) => ({
      ...prev,
      understandingByChapter: {
        ...prev.understandingByChapter,
        [chapterId]: level,
      },
    }));
  };

  const handleSubmitPlan = () => {
    const newPlan = buildStudyPlan(
      state.availableMinutes,
      state.incompleteIds,
      state.understandingByChapter,
      state.planMode
    );
    setState((prev) => ({ ...prev, plan: newPlan }));
    const firstChapter = newPlan.items.find((i) => i.type === 'study' && i.chapter)?.chapter;
    if (firstChapter) setActiveChapterId(firstChapter.id);
    setRoute('plan');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleComplete = (chapterId: string) => {
    setState((prev) => {
      const isDone = prev.completedChapterIds.includes(chapterId);
      const completedChapterIds = isDone
        ? prev.completedChapterIds.filter((id) => id !== chapterId)
        : [...prev.completedChapterIds, chapterId];
      return { ...prev, completedChapterIds };
    });
  };

  const handleMarkUnderstandingStatus = (
    chapterId: string,
    status: 'understood' | 'tricky'
  ) => {
    setState((prev) => {
      if (status === 'understood') {
        return {
          ...prev,
          understoodConceptIds: prev.understoodConceptIds.includes(chapterId)
            ? prev.understoodConceptIds
            : [...prev.understoodConceptIds, chapterId],
          trickyConceptIds: prev.trickyConceptIds.filter((id) => id !== chapterId),
        };
      }
      return {
        ...prev,
        trickyConceptIds: prev.trickyConceptIds.includes(chapterId)
          ? prev.trickyConceptIds
          : [...prev.trickyConceptIds, chapterId],
      };
    });
  };

  const handleCompleteTeachBack = (chapterId: string, practiceDoneDelta: number) => {
    setState((prev) => ({
      ...prev,
      teachBackDoneIds: prev.teachBackDoneIds.includes(chapterId)
        ? prev.teachBackDoneIds
        : [...prev.teachBackDoneIds, chapterId],
      practiceQuestionsDone: prev.practiceQuestionsDone + practiceDoneDelta,
    }));
  };

  const handlePracticeQuestionRevealed = () => {
    setState((prev) => ({
      ...prev,
      practiceQuestionsDone: prev.practiceQuestionsDone + 1,
    }));
  };

  const handleOpenLearn = (chapterId: string) => {
    setActiveChapterId(chapterId);
    setRoute('learn');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenQuiz = (chapterId: string) => {
    setActiveChapterId(chapterId);
    setRoute('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveScore = (chapterId: string, score: number, total: number) => {
    setState((prev) => {
      const nextCompleted =
        score === total && !prev.completedChapterIds.includes(chapterId)
          ? [...prev.completedChapterIds, chapterId]
          : prev.completedChapterIds;
      const nextUnderstood =
        score >= Math.ceil(total * 0.67) && !prev.understoodConceptIds.includes(chapterId)
          ? [...prev.understoodConceptIds, chapterId]
          : prev.understoodConceptIds;
      return {
        ...prev,
        quizScores: {
          ...prev.quizScores,
          [chapterId]: { score, total },
        },
        completedChapterIds: nextCompleted,
        understoodConceptIds: nextUnderstood,
        practiceQuestionsDone: prev.practiceQuestionsDone + total,
      };
    });
  };

  const handleResetAll = () => setShowResetNotice(true);

  const confirmResetAll = () => {
    clearSavedState();
    setState({ ...DEFAULT_STATE });
    setShowResetNotice(false);
    setRoute('welcome');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeChapter = useMemo(
    () => SAMPLE_CHAPTERS.find((c) => c.id === activeChapterId) || SAMPLE_CHAPTERS[0],
    [activeChapterId]
  );

  const suggestedMinutesForActive = useMemo(() => {
    const match = state.plan?.items.find(
      (i) => i.type === 'study' && i.chapter?.id === activeChapter.id
    );
    return match ? match.minutes : activeChapter.baseMinutes;
  }, [state.plan, activeChapter]);

  const nextChapterInPlan = useMemo(() => {
    if (!state.plan) return null;
    const studyIds = state.plan.items
      .filter((i) => i.type === 'study' && i.chapter)
      .map((i) => i.chapter!.id);
    const idx = studyIds.indexOf(activeChapter.id);
    if (idx === -1 || idx === studyIds.length - 1) return null;
    return studyIds[idx + 1];
  }, [state.plan, activeChapter.id]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)] text-[var(--color-ink)]">
      <Header
        route={route}
        hasPlan={Boolean(state.plan)}
        onNavigate={navigate}
        onOpenPanic={handleOpenPanic}
      />

      {showResetNotice && (
        <div
          role="region"
          aria-label="Confirm reset"
          className="bg-white border-b border-[var(--color-border-soft)] px-4 py-3"
        >
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
            <p className="text-[var(--color-ink)]">
              Reset your saved study plan, teach-back progress, and quiz scores?
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowResetNotice(false)}
                className="min-h-[38px] px-4 rounded-lg border border-[var(--color-border-soft)] text-[var(--color-ink)] font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmResetAll}
                className="min-h-[38px] px-4 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white font-medium cursor-pointer"
              >
                Yes, Reset
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        {route === 'welcome' && (
          <WelcomeView
            hasSavedPlan={Boolean(state.plan)}
            language={state.language}
            onChangeLanguage={handleChangeLanguage}
            onStartSetup={() => navigate('setup')}
            onOpenPanic={handleOpenPanic}
            onOpenPlan={() => navigate('plan')}
          />
        )}

        {route === 'setup' && (
          <SetupWizard
            studentClass={state.studentClass}
            board={state.board}
            examDate={state.examDate}
            language={state.language}
            planMode={state.planMode}
            selectedSubject={state.selectedSubject}
            availableMinutes={state.availableMinutes}
            incompleteIds={state.incompleteIds}
            understandingByChapter={state.understandingByChapter}
            onChangeProfile={handleChangeProfile}
            onSelectSubject={handleSelectSubject}
            onChangeMinutes={handleChangeMinutes}
            onToggleChapter={handleToggleChapter}
            onSetAllChapters={handleSetAllChapters}
            onSetUnderstanding={handleSetUnderstanding}
            onSubmitPlan={handleSubmitPlan}
            onBackHome={() => navigate('welcome')}
          />
        )}

        {route === 'plan' && state.plan && (
          <StudyPlanView
            plan={state.plan}
            studentClass={state.studentClass}
            board={state.board}
            language={state.language}
            completedChapterIds={state.completedChapterIds}
            quizScores={state.quizScores}
            teachBackDoneIds={state.teachBackDoneIds}
            onChangeLanguage={handleChangeLanguage}
            onSwitchMode={handleSwitchPlanMode}
            onToggleComplete={handleToggleComplete}
            onOpenLearn={handleOpenLearn}
            onOpenQuiz={handleOpenQuiz}
            onEditSetup={() => navigate('setup')}
            onResetAll={handleResetAll}
          />
        )}

        {route === 'learn' && (
          <ConceptLearningView
            chapter={activeChapter}
            language={state.language}
            suggestedMinutes={suggestedMinutesForActive}
            isCompleted={state.completedChapterIds.includes(activeChapter.id)}
            isUnderstood={state.understoodConceptIds.includes(activeChapter.id)}
            isTricky={state.trickyConceptIds.includes(activeChapter.id)}
            onChangeLanguage={handleChangeLanguage}
            onSelectChapter={(id) => setActiveChapterId(id)}
            onToggleComplete={handleToggleComplete}
            onMarkUnderstandingStatus={handleMarkUnderstandingStatus}
            onCompleteTeachBack={handleCompleteTeachBack}
            onPracticeQuestionRevealed={handlePracticeQuestionRevealed}
            onStartQuiz={handleOpenQuiz}
            onBackToPlan={() => navigate('plan')}
          />
        )}

        {route === 'quiz' && (
          <QuizView
            chapter={activeChapter}
            nextChapterId={nextChapterInPlan}
            onSelectChapter={(id) => setActiveChapterId(id)}
            onSaveScore={handleSaveScore}
            onOpenLearn={handleOpenLearn}
            onBackToPlan={() => navigate('plan')}
          />
        )}

        {route === 'progress' && (
          <ProgressView
            language={state.language}
            completedChapterIds={state.completedChapterIds}
            understoodConceptIds={state.understoodConceptIds}
            trickyConceptIds={state.trickyConceptIds}
            quizScores={state.quizScores}
            teachBackDoneIds={state.teachBackDoneIds}
            practiceQuestionsDone={state.practiceQuestionsDone}
            onChangeLanguage={handleChangeLanguage}
            onOpenLearn={handleOpenLearn}
            onOpenQuiz={handleOpenQuiz}
            onOpenPlan={() => navigate('plan')}
          />
        )}
      </main>

      {route !== 'setup' && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-20 h-[54px] bg-white/95 backdrop-blur-md border-t border-[var(--color-border-soft)] grid grid-cols-4"
        >
          {[
            { id: 'welcome' as AppRoute, label: state.language === 'hinglish' ? 'Home' : 'Home' },
            { id: 'plan' as AppRoute, label: state.language === 'hinglish' ? 'Plan' : 'Plan' },
            { id: 'learn' as AppRoute, label: state.language === 'hinglish' ? 'Teacher' : 'Teacher' },
            { id: 'progress' as AppRoute, label: state.language === 'hinglish' ? 'Progress' : 'Progress' },
          ].map((item) => {
            const active = route === item.id || (item.id === 'learn' && route === 'quiz');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`h-full text-xs font-semibold flex items-center justify-center border-t-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--color-brand)] text-[var(--color-brand)] bg-[var(--color-brand-soft)]/40'
                    : 'border-transparent text-[var(--color-ink-muted)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}

      <footer className={`border-t border-[var(--color-border-soft)] bg-white py-5 px-4 sm:px-6 mt-auto ${route !== 'setup' ? 'pb-20 md:pb-5' : ''}`}>
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)]">
          <p>StudyWise AI · Less panic. More progress. · Private local storage (no paid APIs)</p>
          <p>Study plans never guarantee exam questions or results.</p>
        </div>
      </footer>
    </div>
  );
}
