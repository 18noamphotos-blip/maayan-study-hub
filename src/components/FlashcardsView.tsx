import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Filter,
  HelpCircle,
  RotateCw,
  Shuffle,
  Sparkles,
  Star,
} from 'lucide-react';
import { CardMastery, SavedItem, StudyTopic } from '../types/study';

interface FlashcardsViewProps {
  topic: StudyTopic;
  cardMastery: Record<string, CardMastery>;
  savedItemIds: Set<string>;
  onRateCard: (cardId: string, rating: CardMastery) => void;
  onToggleSave: (item: Omit<SavedItem, 'savedAt'>) => void;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  topic,
  cardMastery,
  savedItemIds,
  onRateCard,
  onToggleSave,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('הכל');
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const categories = useMemo(() => {
    const set = new Set(topic.flashcards.map((c) => c.category));
    return ['הכל', ...Array.from(set)];
  }, [topic.flashcards]);

  const deck = useMemo(() => {
    let cards = topic.flashcards.filter((c) => {
      if (selectedCategory !== 'הכל' && c.category !== selectedCategory) return false;
      if (onlyUnmastered && cardMastery[c.id] === 'mastered') return false;
      return true;
    });
    if (shuffleSeed > 0) {
      cards = [...cards].sort((a, b) => {
        const hashA = (a.id.charCodeAt(3) * 31 + shuffleSeed * 17) % 97;
        const hashB = (b.id.charCodeAt(3) * 31 + shuffleSeed * 17) % 97;
        return hashA - hashB;
      });
    }
    return cards;
  }, [topic.flashcards, selectedCategory, onlyUnmastered, cardMastery, shuffleSeed]);

  const safeIdx = deck.length > 0 ? Math.min(currentIdx, deck.length - 1) : 0;
  const activeCard = deck[safeIdx];

  const masteredCount = topic.flashcards.filter((c) => cardMastery[c.id] === 'mastered').length;

  const goNext = () => {
    setIsFlipped(false);
    setCurrentIdx((i) => (deck.length > 0 ? (i + 1) % deck.length : 0));
  };

  const goPrev = () => {
    setIsFlipped(false);
    setCurrentIdx((i) => (deck.length > 0 ? (i - 1 + deck.length) % deck.length : 0));
  };

  const handleRate = (rating: CardMastery) => {
    if (!activeCard) return;
    onRateCard(activeCard.id, rating);
    setTimeout(() => {
      setIsFlipped(false);
      setCurrentIdx((i) => (deck.length > 1 ? (i + 1) % deck.length : 0));
    }, 180);
  };

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      {/* Header & Stats */}
      <div className="atlas-card rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#14263C]">כרטיסיות שינון חכמות</h2>
            <p className="text-xs sm:text-sm text-[#4B5868]">
              שיטת לייטנר: לחצי על הכרטיס כדי להפוך, ודרגי כמה טוב שלטת במושג
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#2D6A4F]/12 text-[#2D6A4F] px-3 py-1 text-xs font-bold">
              {masteredCount}/{topic.flashcards.length} שולטת פיקס
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <Filter className="w-4 h-4 text-[#B8862D]" />
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setCurrentIdx(0);
                setIsFlipped(false);
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold border transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#14263C] text-[#FAF5E8] border-[#14263C]'
                  : 'bg-[#FAF5E8] text-[#14263C] border-[#E2D4B7] hover:border-[#B8862D]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#E2D4B7]/70">
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#14263C] cursor-pointer">
            <input
              type="checkbox"
              checked={onlyUnmastered}
              onChange={(e) => {
                setOnlyUnmastered(e.target.checked);
                setCurrentIdx(0);
                setIsFlipped(false);
              }}
              className="accent-[#14263C] w-4 h-4"
            />
            הציגי רק כרטיסיות שעוד לא שלטתי בהן
          </label>

          <button
            type="button"
            onClick={() => {
              setShuffleSeed((s) => s + 1);
              setCurrentIdx(0);
              setIsFlipped(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold bg-[#F3E9D2] text-[#14263C] hover:bg-[#E7D8B6] transition cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            ערבבי חפיסה
          </button>
        </div>
      </div>

      {/* Flashcard Stage */}
      {deck.length === 0 ? (
        <div className="atlas-card rounded-2xl p-8 text-center space-y-3">
          <Sparkles className="w-10 h-10 text-[#2D6A4F] mx-auto" />
          <h3 className="text-xl font-bold text-[#14263C]">כל הכבוד! שלטת בכל הכרטיסיות בסינון הזה!</h3>
          <p className="text-sm text-[#4B5868]">
            אפשר לבטל את הסינון כדי לחזור שוב על כל החפיסה או לעבור למבחן הבזק.
          </p>
          <button
            type="button"
            onClick={() => {
              setOnlyUnmastered(false);
              setSelectedCategory('הכל');
            }}
            className="rounded-xl bg-[#14263C] text-[#FAF5E8] px-5 py-2.5 text-sm font-bold cursor-pointer"
          >
            הציגי את כל הכרטיסיות
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4B5868] px-1">
            <span>
              כרטיסייה {safeIdx + 1} מתוך {deck.length} • {activeCard.category}
            </span>
            <button
              type="button"
              onClick={() =>
                onToggleSave({
                  id: `term:card:${activeCard.id}`,
                  kind: 'term',
                  title: activeCard.front,
                  content: activeCard.tip
                    ? `${activeCard.back}\n\nטיפ למבחן: ${activeCard.tip}`
                    : activeCard.back,
                  meta: `כרטיסייה • ${activeCard.category}`,
                })
              }
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold border transition cursor-pointer ${
                savedItemIds.has(`term:card:${activeCard.id}`)
                  ? 'bg-[#FFF6DF] border-[#D4A446] text-[#7A5410]'
                  : 'bg-[#FFFDF7] border-[#E2D4B7] text-[#4B5868] hover:border-[#B8862D]'
              }`}
            >
              <Star
                className={`w-3.5 h-3.5 ${
                  savedItemIds.has(`term:card:${activeCard.id}`) ? 'fill-current' : ''
                }`}
              />
              {savedItemIds.has(`term:card:${activeCard.id}`)
                ? 'שמור בחשובים למבחן'
                : 'שמור לחשובים למבחן'}
            </button>
          </div>

          {/* 3D Flip Card */}
          <div className="perspective-1000">
            <div
              role="button"
              tabIndex={0}
              onClick={() => setIsFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setIsFlipped((f) => !f);
                }
              }}
              className={`flip-card-inner min-h-[290px] sm:min-h-[320px] cursor-pointer select-none ${
                isFlipped ? 'is-flipped' : ''
              }`}
            >
              {/* Front Face */}
              <div className="flip-card-face atlas-double-border absolute inset-0 rounded-2xl bg-[#FFFDF7] p-6 sm:p-8 flex flex-col justify-between items-center text-center">
                <div className="w-full flex items-center justify-between text-xs text-[#B8862D] font-semibold">
                  <span>{activeCard.category}</span>
                  <span>
                    {cardMastery[activeCard.id] === 'mastered'
                      ? '✅ שולטת'
                      : cardMastery[activeCard.id] === 'hard'
                        ? '🔁 לחיזוק'
                        : 'כרטיסיית מושג'}
                  </span>
                </div>

                <div className="space-y-3 my-auto">
                  <h3 className="text-2xl sm:text-3xl font-bold text-[#14263C] leading-snug">
                    {activeCard.front}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4B5868]">
                    נסי להגיד לעצמך בקול מה ההסבר — ואז לחצי להפוך!
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14263C]/70">
                  <RotateCw className="w-3.5 h-3.5" />
                  לחצי להפיכת הכרטיסייה
                </div>
              </div>

              {/* Back Face */}
              <div className="flip-card-face flip-card-back absolute inset-0 rounded-2xl bg-gradient-to-bl from-[#14263C] to-[#1D3552] text-[#FAF5E8] border-2 border-[#D4A446] p-6 sm:p-8 flex flex-col justify-between shadow-xl">
                <div className="flex items-center justify-between text-xs text-[#F4D38A] font-semibold">
                  <span>{activeCard.front}</span>
                  <span>הסבר למבחן</span>
                </div>

                <div className="space-y-3 my-auto text-right">
                  <p className="text-base sm:text-lg leading-relaxed whitespace-pre-line text-[#FFFDF7]">
                    {activeCard.back}
                  </p>
                  {activeCard.tip && (
                    <div className="rounded-xl bg-[#D4A446]/15 border border-[#D4A446]/40 p-3 text-xs sm:text-sm text-[#F8DF9E]">
                      <strong>טיפ למבחן: </strong>
                      {activeCard.tip}
                    </div>
                  )}
                </div>

                <div className="text-center text-xs text-[#FAF5E8]/70">
                  דרגי למטה כדי שהמערכת תדע על מה לחזור איתך
                </div>
              </div>
            </div>
          </div>

          {/* Rating Controls */}
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => handleRate('hard')}
              className="rounded-xl border border-[#B84A39]/40 bg-[#B84A39]/10 hover:bg-[#B84A39]/20 text-[#8F3223] font-bold py-3 px-2 text-xs sm:text-sm transition cursor-pointer flex flex-col items-center gap-1"
            >
              <HelpCircle className="w-4 h-4" />
              עדיין קשה לי
            </button>
            <button
              type="button"
              onClick={() => handleRate('almost')}
              className="rounded-xl border border-[#B8862D]/40 bg-[#B8862D]/12 hover:bg-[#B8862D]/20 text-[#7A5410] font-bold py-3 px-2 text-xs sm:text-sm transition cursor-pointer flex flex-col items-center gap-1"
            >
              <RotateCw className="w-4 h-4" />
              כמעט זוכרת
            </button>
            <button
              type="button"
              onClick={() => handleRate('mastered')}
              className="rounded-xl border border-[#2D6A4F]/40 bg-[#2D6A4F]/12 hover:bg-[#2D6A4F]/20 text-[#1D4D37] font-bold py-3 px-2 text-xs sm:text-sm transition cursor-pointer flex flex-col items-center gap-1"
            >
              <CheckCircle2 className="w-4 h-4" />
              יודעת פיקס!
            </button>
          </div>

          {/* Prev / Next */}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={goPrev}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold border border-[#E2D4B7] bg-[#FFFDF7] text-[#14263C] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
              הקודמת
            </button>
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold border border-[#E2D4B7] bg-[#FFFDF7] text-[#14263C] cursor-pointer"
            >
              הבאה
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
