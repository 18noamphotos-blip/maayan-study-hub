import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Compass,
  Puzzle,
  Quote,
  RefreshCw,
  Search,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { MatchPair, StudyTopic } from '../types/study';

interface GamesViewProps {
  topic: StudyTopic;
  bestMatchTime: number | null;
  onMatchFinished: (seconds: number) => void;
}

type GameTab = 'timeline' | 'match' | 'detective';

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const GamesView: React.FC<GamesViewProps> = ({
  topic,
  bestMatchTime,
  onMatchFinished,
}) => {
  const [activeTab, setActiveTab] = useState<GameTab>('timeline');

  // --- Match Game State ---
  const [roundSeed, setRoundSeed] = useState(0);
  const roundPairs = useMemo<MatchPair[]>(() => {
    return shuffleArray(topic.matchPairs).slice(0, 6);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic.matchPairs, roundSeed]);

  const shuffledTerms = useMemo(() => shuffleArray(roundPairs), [roundPairs]);
  const shuffledMatches = useMemo(() => shuffleArray(roundPairs), [roundPairs]);

  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPair, setWrongPair] = useState<{ termId: string; matchId: string } | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [matchRunning, setMatchRunning] = useState(false);

  const allMatched = matchedIds.length === roundPairs.length && roundPairs.length > 0;

  useEffect(() => {
    if (activeTab !== 'match' || !matchRunning || allMatched) return;
    const timer = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeTab, matchRunning, allMatched]);

  const startNewMatchRound = () => {
    setRoundSeed((s) => s + 1);
    setSelectedTermId(null);
    setMatchedIds([]);
    setWrongPair(null);
    setElapsedSec(0);
    setMatchRunning(false);
  };

  const handleSelectTerm = (id: string) => {
    if (matchedIds.includes(id)) return;
    if (!matchRunning) setMatchRunning(true);
    setSelectedTermId(id);
    setWrongPair(null);
  };

  const handleSelectMatch = (matchId: string) => {
    if (!selectedTermId || matchedIds.includes(matchId)) return;
    if (selectedTermId === matchId) {
      const nextMatched = [...matchedIds, matchId];
      setMatchedIds(nextMatched);
      setSelectedTermId(null);
      setWrongPair(null);
      if (nextMatched.length === roundPairs.length) {
        setMatchRunning(false);
        onMatchFinished(Math.max(1, elapsedSec));
      }
    } else {
      setWrongPair({ termId: selectedTermId, matchId });
      window.setTimeout(() => {
        setWrongPair(null);
        setSelectedTermId(null);
      }, 650);
    }
  };

  // --- Source Detective State ---
  const [detectiveIdx, setDetectiveIdx] = useState(0);
  const [detectiveChosen, setDetectiveChosen] = useState<Record<string, number>>({});
  const activeDetective = topic.sourceDetective[detectiveIdx];
  const detectiveAnswer = activeDetective ? detectiveChosen[activeDetective.id] : undefined;

  return (
    <div className="space-y-5">
      {/* Sub-navigation Tabs */}
      <div className="atlas-card rounded-2xl p-2 grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('timeline')}
          className={`rounded-xl py-2.5 px-2 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
            activeTab === 'timeline'
              ? 'bg-[#14263C] text-[#FAF5E8] shadow-sm'
              : 'text-[#14263C] hover:bg-[#F3E9D2]'
          }`}
        >
          <Compass className="w-4 h-4 shrink-0" />
          <span>ציר הזמן</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('match')}
          className={`rounded-xl py-2.5 px-2 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
            activeTab === 'match'
              ? 'bg-[#14263C] text-[#FAF5E8] shadow-sm'
              : 'text-[#14263C] hover:bg-[#F3E9D2]'
          }`}
        >
          <Puzzle className="w-4 h-4 shrink-0" />
          <span>משחק התאמות</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('detective')}
          className={`rounded-xl py-2.5 px-2 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
            activeTab === 'detective'
              ? 'bg-[#14263C] text-[#FAF5E8] shadow-sm'
              : 'text-[#14263C] hover:bg-[#F3E9D2]'
          }`}
        >
          <Search className="w-4 h-4 shrink-0" />
          <span>בלש מקורות</span>
        </button>
      </div>

      {/* TAB 1: TIMELINE */}
      {activeTab === 'timeline' && (
        <div className="atlas-card rounded-2xl p-5 sm:p-7 space-y-6">
          <div className="border-b border-[#E2D4B7] pb-3">
            <h2 className="text-2xl font-bold text-[#14263C]">ציר הזמן ההיסטורי (1807–1906)</h2>
            <p className="text-sm text-[#4B5868] mt-1">
              הסדר הכרונולוגי עוזר למוח לחבר סיבה ותוצאה — עברי עליו מלמעלה למטה!
            </p>
          </div>

          <div className="relative pr-6 sm:pr-8 space-y-5 before:content-[''] before:absolute before:right-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#D4A446]/60">
            {topic.timeline.map((ev) => (
              <div key={ev.id} className="relative">
                {/* Node dot */}
                <span className="absolute -right-[23px] sm:-right-[31px] top-1.5 w-4 h-4 rounded-full bg-[#14263C] border-2 border-[#D4A446] shadow-sm" />

                <div className="rounded-xl bg-[#FAF5E8]/85 border border-[#E2D4B7] p-4 space-y-1.5 hover:border-[#B8862D] transition">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[#14263C] text-[#F4D38A] px-2.5 py-0.5 text-xs font-extrabold">
                      {ev.yearLabel}
                    </span>
                    <span className="rounded-full bg-[#F3E9D2] text-[#4B5868] px-2.5 py-0.5 text-xs font-medium">
                      {ev.region}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-[#14263C]">{ev.title}</h3>
                  <p className="text-sm text-[#243447] leading-relaxed">{ev.summary}</p>
                  <p className="text-xs sm:text-sm text-[#2D6A4F] font-medium pt-0.5">
                    <strong>למה זה חשוב למבחן:</strong> {ev.significance}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: MATCH GAME */}
      {activeTab === 'match' && (
        <div className="atlas-card rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2D4B7] pb-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#14263C]">משחק התאמות מהיר</h2>
              <p className="text-xs sm:text-sm text-[#4B5868]">
                בחרי מושג מימין ואז את ההסבר המתאים לו משמאל — הכי מהר שאפשר!
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-xl bg-[#F3E9D2] px-3 py-1.5 text-xs font-bold text-[#14263C]">
                <Clock className="w-3.5 h-3.5 text-[#B8862D]" />
                {elapsedSec} שנ׳
              </span>
              {bestMatchTime !== null && (
                <span className="inline-flex items-center gap-1 rounded-xl bg-[#2D6A4F]/12 px-3 py-1.5 text-xs font-bold text-[#2D6A4F]">
                  <Trophy className="w-3.5 h-3.5" />
                  שיא: {bestMatchTime} שנ׳
                </span>
              )}
              <button
                type="button"
                onClick={startNewMatchRound}
                className="inline-flex items-center gap-1 rounded-xl bg-[#14263C] text-[#FAF5E8] px-3 py-1.5 text-xs font-bold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                סיבוב חדש
              </button>
            </div>
          </div>

          {allMatched ? (
            <div className="rounded-2xl bg-[#2D6A4F]/10 border border-[#2D6A4F]/30 p-6 text-center space-y-3">
              <Sparkles className="w-10 h-10 text-[#2D6A4F] mx-auto" />
              <h3 className="text-2xl font-bold text-[#14263C]">
                אלופה! סיימת ב-{Math.max(1, elapsedSec)} שניות!
              </h3>
              <p className="text-sm text-[#4B5868]">
                בכל סיבוב חדש מוגרלים 6 מושגים שונים מהחומר — נסי לשבור את השיא שלך!
              </p>
              <button
                type="button"
                onClick={startNewMatchRound}
                className="rounded-xl bg-[#14263C] text-[#FAF5E8] px-5 py-2.5 text-sm font-bold cursor-pointer"
              >
                שחקי עוד סיבוב
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Terms Column */}
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-[#B8862D]">1. בחרי מושג / אישיות / אירוע:</div>
                {shuffledTerms.map((item) => {
                  const isMatched = matchedIds.includes(item.id);
                  const isSelected = selectedTermId === item.id;
                  const isWrong = wrongPair?.termId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={isMatched}
                      onClick={() => handleSelectTerm(item.id)}
                      className={`w-full text-right rounded-xl border p-3.5 text-sm font-bold transition cursor-pointer ${
                        isMatched
                          ? 'bg-[#2D6A4F]/10 border-[#2D6A4F]/30 text-[#2D6A4F] opacity-60 cursor-default'
                          : isWrong
                            ? 'bg-[#B84A39]/15 border-[#B84A39] text-[#8F3223]'
                            : isSelected
                              ? 'bg-[#14263C] border-[#14263C] text-[#FAF5E8] shadow-md'
                              : 'bg-[#FFFDF7] border-[#E2D4B7] text-[#14263C] hover:border-[#B8862D]'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span>{item.term}</span>
                        {isMatched && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Matches Column */}
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-[#B8862D]">2. לחצי על ההסבר המתאים:</div>
                {shuffledMatches.map((item) => {
                  const isMatched = matchedIds.includes(item.id);
                  const isWrong = wrongPair?.matchId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={isMatched || !selectedTermId}
                      onClick={() => handleSelectMatch(item.id)}
                      className={`w-full text-right rounded-xl border p-3.5 text-sm transition ${
                        isMatched
                          ? 'bg-[#2D6A4F]/10 border-[#2D6A4F]/30 text-[#2D6A4F] opacity-60 cursor-default'
                          : isWrong
                            ? 'bg-[#B84A39]/15 border-[#B84A39] text-[#8F3223]'
                            : selectedTermId
                              ? 'bg-[#FAF5E8] border-[#D4A446] text-[#14263C] hover:bg-[#F3E9D2] cursor-pointer'
                              : 'bg-[#FAF5E8]/60 border-[#E2D4B7] text-[#4B5868] cursor-not-allowed'
                      }`}
                    >
                      {item.match}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SOURCE DETECTIVE */}
      {activeTab === 'detective' && activeDetective && (
        <div className="atlas-card rounded-2xl p-5 sm:p-7 space-y-5 max-w-3xl mx-auto">
          <div className="flex items-center justify-between border-b border-[#E2D4B7] pb-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#14263C]">בלש מקורות — מי אמר את זה?</h2>
              <p className="text-xs sm:text-sm text-[#4B5868]">
                ציטוטים אמיתיים מתוך התעודות בספר — זהי מי הדובר ומה המסר!
              </p>
            </div>
            <span className="rounded-full bg-[#F3E9D2] px-3 py-1 text-xs font-bold text-[#14263C]">
              מקור {detectiveIdx + 1} / {topic.sourceDetective.length}
            </span>
          </div>

          <div className="rounded-2xl bg-[#F7EFE1] border-r-4 border-[#B84A39] p-5 space-y-2.5">
            <Quote className="w-6 h-6 text-[#B84A39]/60" />
            <blockquote className="font-serif-he text-xl sm:text-2xl text-[#14263C] leading-relaxed">
              {activeDetective.quote}
            </blockquote>
            <p className="text-xs sm:text-sm text-[#4B5868]">
              <strong>רמז:</strong> {activeDetective.clue}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {activeDetective.options.map((opt, idx) => {
              const isChosen = detectiveAnswer === idx;
              const isRight = idx === activeDetective.correctIndex;
              let style = 'bg-white border-[#E2D4B7] hover:border-[#B8862D] text-[#14263C]';
              if (detectiveAnswer !== undefined) {
                if (isRight) {
                  style = 'bg-[#2D6A4F]/12 border-[#2D6A4F] text-[#1D4D37] font-bold';
                } else if (isChosen && !isRight) {
                  style = 'bg-[#B84A39]/12 border-[#B84A39] text-[#8F3223]';
                } else {
                  style = 'bg-white/60 border-[#E2D4B7] text-[#4B5868] opacity-70';
                }
              }
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setDetectiveChosen((prev) => ({ ...prev, [activeDetective.id]: idx }))
                  }
                  className={`text-right rounded-xl border p-3.5 text-sm font-semibold transition cursor-pointer ${style}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {detectiveAnswer !== undefined && (
            <div className="rounded-xl bg-[#14263C]/5 border border-[#14263C]/15 p-4 text-sm text-[#14263C] leading-relaxed">
              <strong>
                {detectiveAnswer === activeDetective.correctIndex ? 'בול פגיעה! ' : 'לא נורא, הנה התשובה: '}
              </strong>
              {activeDetective.explanation}
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={detectiveIdx === 0}
              onClick={() => setDetectiveIdx((i) => Math.max(0, i - 1))}
              className="rounded-xl border border-[#E2D4B7] bg-[#FAF5E8] px-4 py-2 text-sm font-semibold text-[#14263C] disabled:opacity-40 cursor-pointer"
            >
              מקור קודם
            </button>
            <button
              type="button"
              disabled={detectiveIdx === topic.sourceDetective.length - 1}
              onClick={() =>
                setDetectiveIdx((i) => Math.min(topic.sourceDetective.length - 1, i + 1))
              }
              className="rounded-xl bg-[#14263C] text-[#FAF5E8] px-4 py-2 text-sm font-semibold disabled:opacity-40 cursor-pointer"
            >
              למקור הבא
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
