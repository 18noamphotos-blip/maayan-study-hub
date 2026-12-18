import React, { useMemo, useState } from 'react';
import { BookA, Search, Star, X } from 'lucide-react';
import { GlossaryEntry, SavedItem, StudyTopic } from '../types/study';
import { useLongPress } from '../hooks/useLongPress';

interface GlossaryModalProps {
  isOpen: boolean;
  topic: StudyTopic;
  savedItemIds: Set<string>;
  onToggleSave: (item: Omit<SavedItem, 'savedAt'>) => void;
  onClose: () => void;
}

const GlossaryRow: React.FC<{
  entry: GlossaryEntry;
  isSaved: boolean;
  onToggle: () => void;
}> = ({ entry, isSaved, onToggle }) => {
  const longPress = useLongPress(onToggle);
  return (
    <div
      {...longPress}
      className={`rounded-xl border p-3.5 sm:p-4 space-y-1.5 select-none transition ${
        isSaved
          ? 'bg-[#FFF6DF] border-[#D4A446]'
          : 'bg-[#FAF5E8]/80 border-[#E2D4B7]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-bold text-base text-[#14263C]">{entry.term}</h3>
          {entry.pageRef && (
            <span className="shrink-0 rounded-md bg-[#F3E9D2] text-[#8A6116] px-2 py-0.5 text-[11px] font-bold">
              {entry.pageRef}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onToggle}
          aria-label={isSaved ? 'הסר מחשובים למבחן' : 'שמור בחשובים למבחן'}
          className={`shrink-0 rounded-lg p-1.5 transition cursor-pointer ${
            isSaved
              ? 'bg-[#D4A446]/25 text-[#8A6116]'
              : 'text-[#4B5868] hover:bg-[#E7D8B6]/60 hover:text-[#8A6116]'
          }`}
        >
          <Star className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>
      <p className="text-sm text-[#243447] leading-relaxed">{entry.definition}</p>
      {entry.exampleOrTip && (
        <p className="text-xs text-[#2D6A4F] font-medium pt-0.5">
          <strong>טיפ למבחן:</strong> {entry.exampleOrTip}
        </p>
      )}
    </div>
  );
};

export const GlossaryModal: React.FC<GlossaryModalProps> = ({
  isOpen,
  topic,
  savedItemIds,
  onToggleSave,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return topic.glossary.filter((entry) => {
      if (selectedSectionId !== 'all' && entry.sectionId !== selectedSectionId) return false;
      if (!q) return true;
      const inTerm = entry.term.toLowerCase().includes(q);
      const inDef = entry.definition.toLowerCase().includes(q);
      const inAliases = (entry.aliases ?? []).some((a) => a.toLowerCase().includes(q));
      return inTerm || inDef || inAliases;
    });
  }, [topic.glossary, query, selectedSectionId]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#14263C]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="atlas-double-border w-full sm:max-w-2xl h-[88dvh] sm:h-[82dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#FFFDF7] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E2D4B7] bg-[#FAF5E8] space-y-3 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#14263C] text-[#F4D38A] flex items-center justify-center">
                <BookA className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-[#14263C]">
                  מילון מושגים למבחן ({topic.glossary.length} מילים)
                </h2>
                <p className="text-xs text-[#4B5868]">
                  חפשי כל מושג או מילה קשה מהספר לקבלת פירוש פשוט
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="סגירה"
              className="rounded-lg p-1.5 text-[#4B5868] hover:bg-[#E7D8B6]/60 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search input */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#B8862D] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="חפשי מושג... (למשל: דרוויניזם, פשודה, אוריינט, פטרנליזם)"
              className="w-full rounded-xl border border-[#E2D4B7] bg-white pr-9 pl-3 py-2 text-sm text-[#14263C] focus:outline-none focus:border-[#B8862D]"
            />
          </div>

          {/* Chapter filter pills */}
          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setSelectedSectionId('all')}
              className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold border transition cursor-pointer ${
                selectedSectionId === 'all'
                  ? 'bg-[#14263C] text-[#FAF5E8] border-[#14263C]'
                  : 'bg-white text-[#14263C] border-[#E2D4B7] hover:border-[#B8862D]'
              }`}
            >
              הכל ({topic.glossary.length})
            </button>
            {topic.sections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => setSelectedSectionId(sec.id)}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold border transition cursor-pointer ${
                  selectedSectionId === sec.id
                    ? 'bg-[#14263C] text-[#FAF5E8] border-[#14263C]'
                    : 'bg-white text-[#14263C] border-[#E2D4B7] hover:border-[#B8862D]'
                }`}
              >
                פרק {sec.order}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Glossary List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="text-center py-10 text-sm text-[#4B5868]">
              לא נמצאו מושגים התואמים ל-"{query}". נסי מילה אחרת!
            </div>
          ) : (
            filtered.map((entry, idx) => {
              const itemId = `term:${entry.term}`;
              return (
                <GlossaryRow
                  key={`${entry.term}-${idx}`}
                  entry={entry}
                  isSaved={savedItemIds.has(itemId)}
                  onToggle={() =>
                    onToggleSave({
                      id: itemId,
                      kind: 'term',
                      title: entry.term,
                      content: entry.exampleOrTip
                        ? `${entry.definition}\n\nטיפ למבחן: ${entry.exampleOrTip}`
                        : entry.definition,
                      meta: entry.pageRef ? `מילון • ${entry.pageRef}` : 'מילון מושגים',
                    })
                  }
                />
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
