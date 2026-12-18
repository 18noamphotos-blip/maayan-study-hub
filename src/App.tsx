import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Compass,
  FileCheck2,
  Gamepad2,
  Layers,
  LayoutGrid,
  Map,
  Pause,
  Play,
  RotateCcw,
  Star,
  Timer,
  Zap,
} from 'lucide-react';
import { DEFAULT_SUBJECT_ID, DEFAULT_TOPIC_ID, SUBJECTS } from './data/subjects';
import { useStudyProgress } from './hooks/useStudyProgress';
import { SavedItem, StudyMode } from './types/study';
import { OverviewView } from './components/OverviewView';
import { SummariesView } from './components/SummariesView';
import { FlashcardsView } from './components/FlashcardsView';
import { GamesView } from './components/GamesView';
import { BlitzQuizView } from './components/BlitzQuizView';
import { SampleExamView } from './components/SampleExamView';
import { SubjectSwitcherModal } from './components/SubjectSwitcherModal';
import { FeedbackWidget } from './components/FeedbackWidget';
import { SavedFolderModal } from './components/SavedFolderModal';

const NAV_ITEMS: { id: StudyMode; label: string; shortLabel: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'מפת המסע', shortLabel: 'ראשי', icon: <Map className="w-4 h-4" /> },
  { id: 'summaries', label: 'סיכומים', shortLabel: 'סיכומים', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'flashcards', label: 'כרטיסיות', shortLabel: 'כרטיסיות', icon: <Layers className="w-4 h-4" /> },
  { id: 'games', label: 'ציר זמן ומשחקים', shortLabel: 'משחקים', icon: <Gamepad2 className="w-4 h-4" /> },
  { id: 'blitz', label: 'מבחן בזק', shortLabel: 'בזק', icon: <Zap className="w-4 h-4" /> },
  { id: 'exam', label: 'מבחן לדוגמה', shortLabel: 'מבחן', icon: <FileCheck2 className="w-4 h-4" /> },
];

const POMODORO_SECONDS = 15 * 60;

export function App() {
  const [subjectId, setSubjectId] = useState(DEFAULT_SUBJECT_ID);
  const [topicId, setTopicId] = useState(DEFAULT_TOPIC_ID);
  const [mode, setMode] = useState<StudyMode>('overview');
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [savedFolderOpen, setSavedFolderOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Subtle 15-min focus timer
  const [timerOpen, setTimerOpen] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSec, setTimerSec] = useState(POMODORO_SECONDS);

  const subject = SUBJECTS.find((s) => s.id === subjectId) ?? SUBJECTS[0];
  const topic = subject.topics.find((t) => t.id === topicId) ?? subject.topics[0];

  const {
    progress,
    markSectionComplete,
    rateFlashcard,
    recordQuestionAnswer,
    recordBlitzFinish,
    recordExamFinish,
    recordMatchFinish,
    toggleSavedItem,
    removeSavedItem,
  } = useStudyProgress(topic.id);

  const savedItemIds = useMemo(
    () => new Set((progress.savedItems ?? []).map((i) => i.id)),
    [progress.savedItems]
  );

  const handleToggleSave = (item: Omit<SavedItem, 'savedAt'>) => {
    const alreadySaved = savedItemIds.has(item.id);
    toggleSavedItem(item);
    setToastMsg(
      alreadySaved ? 'הוסר מתיקיית ״חשובים למבחן״' : 'נשמר בתיקיית ״חשובים למבחן״ ⭐'
    );
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2200);
  };

  // Apply subject theme tokens dynamically for multi-subject extensibility
  useEffect(() => {
    const root = document.documentElement;
    const t = subject.theme;
    root.style.setProperty('--bg-page', t.bgPage);
    root.style.setProperty('--bg-card', t.bgCard);
    root.style.setProperty('--bg-accent-soft', t.bgAccentSoft);
    root.style.setProperty('--ink-primary', t.inkPrimary);
    root.style.setProperty('--ink-secondary', t.inkSecondary);
    root.style.setProperty('--accent-primary', t.accentPrimary);
    root.style.setProperty('--accent-secondary', t.accentSecondary);
    root.style.setProperty('--accent-success', t.accentSuccess);
    root.style.setProperty('--border-color', t.borderColor);
  }, [subject]);

  useEffect(() => {
    if (!timerRunning) return;
    if (timerSec <= 0) {
      setTimerRunning(false);
      return;
    }
    const id = window.setInterval(() => {
      setTimerSec((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerSec]);

  const handleNavigate = (nextMode: StudyMode) => {
    setMode(nextMode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formattedTimer = `${String(Math.floor(timerSec / 60)).padStart(2, '0')}:${String(
    timerSec % 60
  ).padStart(2, '0')}`;

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Top Sticky Atlas Header */}
      <header className="sticky top-0 z-40 bg-[#FAF5E8]/92 backdrop-blur-md border-b border-[#E2D4B7]">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-6 h-16 flex items-center justify-between gap-2">
          {/* Brand / Active Subject */}
          <button
            type="button"
            onClick={() => handleNavigate('overview')}
            className="flex items-center gap-2.5 text-right cursor-pointer min-w-0"
          >
            <div className="w-10 h-10 rounded-xl bg-[#14263C] text-[#F4D38A] flex items-center justify-center shrink-0 shadow-sm border border-[#D4A446]/40">
              <Compass className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-serif-he font-bold text-base sm:text-lg text-[#14263C] leading-tight truncate">
                האטלס של מעיין
              </div>
              <div className="text-[11px] sm:text-xs text-[#4B5868] truncate">
                {subject.name} • {topic.shortTitle}
              </div>
            </div>
          </button>

          {/* Header Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Focus Timer Pill */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setTimerOpen((o) => !o)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-2 text-xs font-bold border transition cursor-pointer ${
                  timerRunning
                    ? 'bg-[#2D6A4F] text-white border-[#2D6A4F]'
                    : 'bg-[#FFFDF7] text-[#14263C] border-[#E2D4B7] hover:border-[#B8862D]'
                }`}
                title="טיימר מיקוד 15 דקות"
              >
                <Timer className="w-3.5 h-3.5" />
                <span className="tabular-nums">{formattedTimer}</span>
              </button>

              {timerOpen && (
                <div className="absolute left-0 mt-2 w-56 rounded-2xl atlas-card p-3.5 shadow-xl space-y-2.5 z-50">
                  <div className="text-xs font-bold text-[#14263C]">טיימר מיקוד (פומודורו קצר)</div>
                  <div className="text-2xl font-extrabold text-center tabular-nums text-[#14263C]">
                    {formattedTimer}
                  </div>
                  <p className="text-[11px] text-[#4B5868] text-center">
                    15 דקות ריכוז מלא + 3 דקות הפסקה = הכי אפקטיבי לזיכרון!
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTimerRunning((r) => !r)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#14263C] text-[#FAF5E8] px-3 py-1.5 text-xs font-bold cursor-pointer"
                    >
                      {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {timerRunning ? 'השהה' : 'התחל'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTimerRunning(false);
                        setTimerSec(POMODORO_SECONDS);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#F3E9D2] text-[#14263C] px-2.5 py-1.5 text-xs font-bold cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      אפס
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Important for Exam Saved Folder Button */}
            <button
              type="button"
              onClick={() => setSavedFolderOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF6DF] hover:bg-[#F7E7BD] border border-[#D4A446]/65 px-2.5 sm:px-3 py-2 text-xs font-bold text-[#7A5410] transition cursor-pointer"
              title="תיקיית חשובים למבחן"
            >
              <Star className="w-3.5 h-3.5 fill-current shrink-0" />
              <span className="hidden sm:inline">חשובים למבחן</span>
              <span className="rounded-full bg-[#14263C] text-[#F4D38A] px-1.5 py-0.2 text-[10px] font-extrabold tabular-nums">
                {(progress.savedItems ?? []).length}
              </span>
            </button>

            {/* Subtle Modular Subject Switcher */}
            <button
              type="button"
              onClick={() => setSwitcherOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F3E9D2] hover:bg-[#E7D8B6] border border-[#DFCCA6] px-2.5 sm:px-3.5 py-2 text-xs font-bold text-[#14263C] transition cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#B8862D]" />
              <span className="hidden sm:inline">מקצועות</span>
            </button>
          </div>
        </div>

        {/* Desktop & iPad Landscape Top Mode Tabs */}
        <nav
          aria-label="ניווט ראשי"
          className="hidden md:block border-t border-[#E2D4B7]/70 bg-[#FFFDF7]/75"
        >
          <div className="max-w-5xl mx-auto px-6 py-2 flex items-center gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold transition cursor-pointer ${
                    active
                      ? 'bg-[#14263C] text-[#FAF5E8] shadow-sm'
                      : 'text-[#4B5868] hover:text-[#14263C] hover:bg-[#F3E9D2]/70'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-3.5 sm:px-6 pt-5 pb-28 md:pb-12">
        {mode === 'overview' && (
          <OverviewView topic={topic} progress={progress} onNavigate={handleNavigate} />
        )}
        {mode === 'summaries' && (
          <SummariesView
            topic={topic}
            completedSections={progress.completedSections}
            savedItemIds={savedItemIds}
            onCompleteSection={markSectionComplete}
            onToggleSave={handleToggleSave}
          />
        )}
        {mode === 'flashcards' && (
          <FlashcardsView
            topic={topic}
            cardMastery={progress.cardMastery}
            savedItemIds={savedItemIds}
            onRateCard={rateFlashcard}
            onToggleSave={handleToggleSave}
          />
        )}
        {mode === 'games' && (
          <GamesView
            topic={topic}
            bestMatchTime={progress.matchBestTimeSec}
            onMatchFinished={recordMatchFinish}
          />
        )}
        {mode === 'blitz' && (
          <BlitzQuizView
            topic={topic}
            bestScore={progress.blitzBestScore}
            answeredQuestions={progress.answeredQuestions}
            onAnswerQuestion={recordQuestionAnswer}
            onFinishBlitz={recordBlitzFinish}
          />
        )}
        {mode === 'exam' && (
          <SampleExamView topic={topic} onFinishExam={recordExamFinish} />
        )}
      </main>

      {/* Mobile & iPad Portrait Fixed Bottom Navigation */}
      <nav
        aria-label="ניווט תחתון"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FFFDF7]/95 backdrop-blur-md border-t border-[#E2D4B7] pb-safe shadow-[0_-6px_20px_rgba(20,38,60,0.08)]"
      >
        <div className="grid grid-cols-6 gap-0.5 px-1.5 pt-1.5">
          {NAV_ITEMS.map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 px-1 text-[10px] font-bold transition cursor-pointer ${
                  active
                    ? 'bg-[#14263C] text-[#F4D38A]'
                    : 'text-[#4B5868] hover:text-[#14263C]'
                }`}
              >
                {item.icon}
                <span className="truncate max-w-full">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Subject Switcher Modal */}
      <SubjectSwitcherModal
        isOpen={switcherOpen}
        subjects={SUBJECTS}
        activeSubjectId={subject.id}
        activeTopicId={topic.id}
        onSelect={(nextSubId, nextTopId) => {
          setSubjectId(nextSubId);
          setTopicId(nextTopId);
          setMode('overview');
        }}
        onClose={() => setSwitcherOpen(false)}
      />

      {/* Saved "Important for Exam" Folder Modal */}
      <SavedFolderModal
        isOpen={savedFolderOpen}
        items={progress.savedItems ?? []}
        onRemove={removeSavedItem}
        onClose={() => setSavedFolderOpen(false)}
      />

      {/* Save/Remove Toast */}
      {toastMsg && (
        <div className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#14263C] text-[#F4D38A] border border-[#D4A446]/60 px-4 py-2 text-xs sm:text-sm font-bold shadow-xl pointer-events-none">
          {toastMsg}
        </div>
      )}

      {/* Persistent Maayan Feedback Widget */}
      <FeedbackWidget
        subjectName={subject.name}
        topicTitle={topic.shortTitle}
        screenLabel={NAV_ITEMS.find((n) => n.id === mode)?.label ?? mode}
      />
    </div>
  );
}

export default App;
