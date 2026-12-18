import React, { useState } from 'react';
import {
  BookA,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Quote,
  Sparkles,
  Star,
  Tag,
  X,
} from 'lucide-react';
import { GlossaryEntry, SavedItem, StudyTopic } from '../types/study';
import { useLongPress } from '../hooks/useLongPress';
import { GlossaryModal } from './GlossaryModal';

interface SummariesViewProps {
  topic: StudyTopic;
  completedSections: string[];
  savedItemIds: Set<string>;
  onCompleteSection: (sectionId: string) => void;
  onToggleSave: (item: Omit<SavedItem, 'savedAt'>) => void;
}

const SummaryBulletCard: React.FC<{
  heading: string;
  body: string;
  isSaved: boolean;
  onToggleSave: () => void;
}> = ({ heading, body, isSaved, onToggleSave }) => {
  const longPress = useLongPress(onToggleSave);
  return (
    <div
      {...longPress}
      className={`rounded-xl border p-4 space-y-1.5 select-none transition ${
        isSaved
          ? 'bg-[#FFF6DF] border-[#D4A446]'
          : 'bg-[#FAF5E8]/75 border-[#E2D4B7]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-base sm:text-lg font-bold text-[#14263C]">{heading}</h3>
        <button
          type="button"
          onClick={onToggleSave}
          aria-label={isSaved ? 'הסר מתיקיית חשובים למבחן' : 'שמור בתיקיית חשובים למבחן'}
          title={isSaved ? 'שמור בחשובים למבחן (לחצי להסרה)' : 'שמור בתיקיית "חשובים למבחן"'}
          className={`shrink-0 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold transition cursor-pointer ${
            isSaved
              ? 'bg-[#D4A446]/25 text-[#7A5410]'
              : 'text-[#4B5868] hover:bg-[#E7D8B6]/60 hover:text-[#7A5410]'
          }`}
        >
          <Star className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          <span className="hidden sm:inline">{isSaved ? 'שמור' : 'שמירה'}</span>
        </button>
      </div>
      <p className="text-sm sm:text-[15px] text-[#243447] leading-relaxed">{body}</p>
    </div>
  );
};

export const SummariesView: React.FC<SummariesViewProps> = ({
  topic,
  completedSections,
  savedItemIds,
  onCompleteSection,
  onToggleSave,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [activeKeyword, setActiveKeyword] = useState<string | null>(null);
  const [glossaryOpen, setGlossaryOpen] = useState(false);

  const section = topic.sections[activeIndex];

  const findGlossaryEntry = (kw: string): GlossaryEntry | undefined => {
    const clean = kw.trim();
    return (
      topic.glossary.find((g) => g.term === clean) ||
      topic.glossary.find((g) => (g.aliases ?? []).includes(clean)) ||
      topic.glossary.find((g) => g.term.includes(clean) || clean.includes(g.term))
    );
  };

  const activeEntry = activeKeyword ? findGlossaryEntry(activeKeyword) : undefined;
  const isCompleted = completedSections.includes(section.id);
  const chosenOption = selectedAnswers[section.id];
  const isAnswered = chosenOption !== undefined;
  const isCorrect = chosenOption === section.miniCheck.correctIndex;

  const handleSelectMiniCheck = (idx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [section.id]: idx }));
    if (idx === section.miniCheck.correctIndex) {
      onCompleteSection(section.id);
    }
  };

  return (
    <div className="space-y-5">
      {/* Chapter Horizontal Selector (great on mobile/iPad/desktop) */}
      <div className="atlas-card rounded-2xl p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 px-1">
          <span className="text-xs font-bold text-[#4B5868]">
            פרק {activeIndex + 1} מתוך {topic.sections.length} • {completedSections.length} הושלמו
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setGlossaryOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#14263C] hover:bg-[#1E3756] text-[#F4D38A] px-3 py-1.5 text-xs font-bold shadow-xs transition cursor-pointer"
            >
              <BookA className="w-3.5 h-3.5" />
              מילון מושגים ({topic.glossary.length})
            </button>
            <span className="text-xs text-[#B8862D] font-semibold">{section.pagesRef}</span>
          </div>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {topic.sections.map((sec, idx) => {
            const done = completedSections.includes(sec.id);
            const active = idx === activeIndex;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setActiveKeyword(null);
                }}
                className={`shrink-0 inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-[#14263C] text-[#FAF5E8] border-[#14263C] shadow-sm'
                    : done
                      ? 'bg-[#2D6A4F]/10 text-[#2D6A4F] border-[#2D6A4F]/30 hover:bg-[#2D6A4F]/15'
                      : 'bg-[#FAF5E8] text-[#14263C] border-[#E2D4B7] hover:border-[#B8862D]'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <span className="w-5 h-5 rounded-full bg-black/10 inline-flex items-center justify-center text-xs">
                    {sec.order}
                  </span>
                )}
                <span className="max-w-[170px] truncate">{sec.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Summary Card */}
      <article className="atlas-card rounded-2xl p-5 sm:p-7 space-y-6">
        {/* Header */}
        <header className="space-y-2 border-b border-[#E2D4B7] pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F3E9D2] text-[#14263C] border border-[#E2D4B7] px-3 py-0.5 text-xs font-semibold">
              <BookOpen className="w-3.5 h-3.5 text-[#B8862D]" />
              פרק {section.order} • {section.pagesRef}
            </span>
            {isCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#2D6A4F]/12 text-[#2D6A4F] px-3 py-0.5 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                סומן כנלמד!
              </span>
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#14263C]">{section.title}</h2>
          <p className="text-sm sm:text-base text-[#4B5868]">{section.subtitle}</p>
        </header>

        {/* TL;DR Box */}
        <div className="rounded-xl bg-[#14263C] text-[#FAF5E8] p-4 sm:p-5 space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-wide text-[#F4D38A]">
            בשורה התחתונה (ב-10 שניות)
          </div>
          <p className="text-sm sm:text-base leading-relaxed">{section.tldr}</p>
        </div>

        {/* Simple Language Explanation Cards */}
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-xs text-[#8A6116] font-medium">
            <Star className="w-3.5 h-3.5 fill-current shrink-0" />
            טיפ: לחיצה ארוכה (או על ה-⭐) על כל סעיף או מושג שומרת אותו בתיקיית ״חשובים למבחן״
          </div>
          {section.simpleBullets.map((item, idx) => {
            const bulletId = `summary:${section.id}:${idx}`;
            return (
              <SummaryBulletCard
                key={bulletId}
                heading={item.heading}
                body={item.body}
                isSaved={savedItemIds.has(bulletId)}
                onToggleSave={() =>
                  onToggleSave({
                    id: bulletId,
                    kind: 'summary',
                    title: item.heading,
                    content: item.body,
                    meta: `פרק ${section.order} • ${section.pagesRef}`,
                  })
                }
              />
            );
          })}
        </div>

        {/* Memory Hack Callout */}
        <div className="rounded-xl bg-[#FFF6DF] border-2 border-[#D4A446]/60 p-4 sm:p-5 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#D4A446]/25 text-[#8A6116] flex items-center justify-center shrink-0">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-base text-[#6E4C0E]">{section.memoryHack.title}</h3>
            <p className="text-sm sm:text-[15px] text-[#3E2D0C] leading-relaxed">
              {section.memoryHack.content}
            </p>
          </div>
        </div>

        {/* Optional Comparison Table */}
        {section.comparisonTable && (
          <div className="space-y-2.5">
            <h3 className="text-lg font-bold text-[#14263C]">{section.comparisonTable.title}</h3>
            <div className="overflow-x-auto rounded-xl border border-[#E2D4B7]">
              <table className="w-full text-right border-collapse text-sm">
                <thead>
                  <tr className="bg-[#14263C] text-[#FAF5E8]">
                    {section.comparisonTable.columns.map((col, cIdx) => (
                      <th key={cIdx} className="p-3 font-bold border-l border-white/10 last:border-l-0">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {section.comparisonTable.rows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className={rIdx % 2 === 0 ? 'bg-[#FFFDF7]' : 'bg-[#FAF5E8]/80'}
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`p-3 border-t border-l border-[#E2D4B7] last:border-l-0 align-top leading-relaxed ${
                            cIdx === 0 ? 'font-bold text-[#14263C] min-w-[120px]' : 'text-[#243447]'
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Optional Primary Source Spotlight */}
        {section.sourceSpotlight && (
          <div className="rounded-xl bg-[#F7EFE1] border-r-4 border-[#B84A39] p-4 sm:p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#B84A39]">
              <Quote className="w-4 h-4" />
              זרקור על מקור מהספר: {section.sourceSpotlight.title}
            </div>
            <blockquote className="font-serif-he text-base sm:text-lg text-[#14263C] italic leading-relaxed">
              {section.sourceSpotlight.quote}
            </blockquote>
            <p className="text-sm text-[#4B5868] leading-relaxed">
              <strong className="text-[#14263C]">מה חשוב לכתוב במבחן: </strong>
              {section.sourceSpotlight.meaning}
            </p>
          </div>
        )}

        {/* Interactive Exam Keywords with Instant Definition Popover */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#4B5868]">
              <Tag className="w-3.5 h-3.5 text-[#B8862D]" />
              מילות מפתח למבחן — לחצי על כל מילה לפירוש מיידי:
            </div>
            <button
              type="button"
              onClick={() => setGlossaryOpen(true)}
              className="text-xs font-bold text-[#B84A39] hover:underline cursor-pointer"
            >
              פתחי את המילון המלא →
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {section.examKeywords.map((kw, idx) => {
              const isSelected = activeKeyword === kw;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveKeyword(isSelected ? null : kw)}
                  className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#14263C] text-[#F4D38A] border-[#14263C] shadow-sm'
                      : 'bg-[#F3E9D2] border-[#DFCCA6] text-[#14263C] hover:border-[#B8862D] hover:bg-[#EBDCBA]'
                  }`}
                >
                  {kw}
                </button>
              );
            })}
          </div>

          {/* Instant Inline Definition Card */}
          {activeKeyword && activeEntry && (
            <div className="rounded-xl bg-[#FFFDF7] border-2 border-[#D4A446] p-4 shadow-md space-y-1.5 animate-fade-in">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BookA className="w-4 h-4 text-[#B8862D] shrink-0" />
                  <h4 className="font-bold text-sm sm:text-base text-[#14263C]">
                    {activeEntry.term}
                  </h4>
                  {activeEntry.pageRef && (
                    <span className="rounded-md bg-[#F3E9D2] text-[#8A6116] px-2 py-0.5 text-[11px] font-bold">
                      {activeEntry.pageRef}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      onToggleSave({
                        id: `term:${activeEntry.term}`,
                        kind: 'term',
                        title: activeEntry.term,
                        content: activeEntry.exampleOrTip
                          ? `${activeEntry.definition}\n\nטיפ למבחן: ${activeEntry.exampleOrTip}`
                          : activeEntry.definition,
                        meta: activeEntry.pageRef ? `מילון • ${activeEntry.pageRef}` : 'מילון מושגים',
                      })
                    }
                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold transition cursor-pointer ${
                      savedItemIds.has(`term:${activeEntry.term}`)
                        ? 'bg-[#D4A446]/25 text-[#7A5410]'
                        : 'text-[#4B5868] hover:bg-[#F3E9D2]'
                    }`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        savedItemIds.has(`term:${activeEntry.term}`) ? 'fill-current' : ''
                      }`}
                    />
                    {savedItemIds.has(`term:${activeEntry.term}`) ? 'שמור' : 'שמור למבחן'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveKeyword(null)}
                    aria-label="סגור פירוש"
                    className="rounded-md p-1 text-[#4B5868] hover:bg-[#F3E9D2] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-[#243447] leading-relaxed">{activeEntry.definition}</p>
              {activeEntry.exampleOrTip && (
                <p className="text-xs text-[#2D6A4F] font-semibold">
                  טיפ למבחן: {activeEntry.exampleOrTip}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Active Recall Mini Check */}
        <div className="rounded-2xl bg-[#14263C]/[0.04] border border-[#14263C]/15 p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#14263C]">
            <Sparkles className="w-4 h-4 text-[#B8862D]" />
            בדקי את עצמך (שליפה פעילה לסיום הפרק)
          </div>
          <p className="text-sm sm:text-base font-semibold text-[#14263C]">
            {section.miniCheck.question}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {section.miniCheck.options.map((opt, idx) => {
              const selected = chosenOption === idx;
              const isRightOpt = idx === section.miniCheck.correctIndex;
              let btnStyle = 'bg-white border-[#E2D4B7] hover:border-[#B8862D] text-[#14263C]';
              if (isAnswered) {
                if (isRightOpt) {
                  btnStyle = 'bg-[#2D6A4F]/12 border-[#2D6A4F] text-[#1D4D37] font-semibold';
                } else if (selected && !isRightOpt) {
                  btnStyle = 'bg-[#B84A39]/12 border-[#B84A39] text-[#8F3223]';
                } else {
                  btnStyle = 'bg-white/60 border-[#E2D4B7] text-[#4B5868] opacity-75';
                }
              }
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectMiniCheck(idx)}
                  className={`text-right rounded-xl border p-3 text-sm transition cursor-pointer ${btnStyle}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {isAnswered && (
            <div
              className={`rounded-xl p-3 text-sm leading-relaxed ${
                isCorrect
                  ? 'bg-[#2D6A4F]/12 text-[#1D4D37] border border-[#2D6A4F]/30'
                  : 'bg-[#B84A39]/10 text-[#8F3223] border border-[#B84A39]/30'
              }`}
            >
              <strong>{isCorrect ? 'כל הכבוד! ' : 'כמעט! '}</strong>
              {section.miniCheck.explanation}
            </div>
          )}
        </div>

        {/* Bottom Prev / Next Navigation */}
        <div className="flex items-center justify-between pt-2 border-t border-[#E2D4B7]">
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={() => {
              setActiveIndex((i) => Math.max(0, i - 1));
              setActiveKeyword(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold border border-[#E2D4B7] bg-[#FAF5E8] text-[#14263C] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-4 h-4" />
            לפרק הקודם
          </button>

          {!isCompleted && (
            <button
              type="button"
              onClick={() => onCompleteSection(section.id)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-[#2D6A4F] hover:bg-[#2D6A4F]/10 transition cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              סמני פרק כנלמד
            </button>
          )}

          <button
            type="button"
            disabled={activeIndex === topic.sections.length - 1}
            onClick={() => {
              setActiveIndex((i) => Math.min(topic.sections.length - 1, i + 1));
              setActiveKeyword(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold bg-[#14263C] text-[#FAF5E8] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            לפרק הבא
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      </article>

      <GlossaryModal
        isOpen={glossaryOpen}
        topic={topic}
        savedItemIds={savedItemIds}
        onToggleSave={onToggleSave}
        onClose={() => setGlossaryOpen(false)}
      />
    </div>
  );
};
