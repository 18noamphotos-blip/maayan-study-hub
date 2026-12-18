import React, { useMemo, useState } from 'react';
import { BookA, BookOpen, Star, Trash2, X } from 'lucide-react';
import { SavedItem } from '../types/study';

interface SavedFolderModalProps {
  isOpen: boolean;
  items: SavedItem[];
  onRemove: (id: string) => void;
  onClose: () => void;
}

type FilterKind = 'all' | 'summary' | 'term';

export const SavedFolderModal: React.FC<SavedFolderModalProps> = ({
  isOpen,
  items,
  onRemove,
  onClose,
}) => {
  const [filter, setFilter] = useState<FilterKind>('all');

  const summaryCount = useMemo(() => items.filter((i) => i.kind === 'summary').length, [items]);
  const termCount = useMemo(() => items.filter((i) => i.kind === 'term').length, [items]);

  const visibleItems = useMemo(() => {
    if (filter === 'all') return items;
    return items.filter((i) => i.kind === filter);
  }, [items, filter]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#14263C]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="atlas-double-border w-full sm:max-w-2xl h-[86dvh] sm:h-[80dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#FFFDF7] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E2D4B7] bg-[#FAF5E8] space-y-3 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#D4A446] text-[#14263C] flex items-center justify-center shadow-xs">
                <Star className="w-5 h-5 fill-current" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-[#14263C]">
                  חשובים למבחן ({items.length})
                </h2>
                <p className="text-xs text-[#4B5868]">
                  התיקייה האישית שלך — כל הסיכומים והמושגים ששמרת לחזרה מהירה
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

          {/* Filter pills */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold border transition cursor-pointer ${
                filter === 'all'
                  ? 'bg-[#14263C] text-[#FAF5E8] border-[#14263C]'
                  : 'bg-white text-[#14263C] border-[#E2D4B7]'
              }`}
            >
              הכל ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('summary')}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold border transition cursor-pointer ${
                filter === 'summary'
                  ? 'bg-[#14263C] text-[#FAF5E8] border-[#14263C]'
                  : 'bg-white text-[#14263C] border-[#E2D4B7]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              סיכומים ({summaryCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('term')}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold border transition cursor-pointer ${
                filter === 'term'
                  ? 'bg-[#14263C] text-[#FAF5E8] border-[#14263C]'
                  : 'bg-white text-[#14263C] border-[#E2D4B7]'
              }`}
            >
              <BookA className="w-3.5 h-3.5" />
              מושגים ({termCount})
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {visibleItems.length === 0 ? (
            <div className="rounded-2xl bg-[#FAF5E8] border border-dashed border-[#D4A446] p-8 text-center space-y-2.5">
              <Star className="w-10 h-10 text-[#D4A446] mx-auto" />
              <h3 className="text-lg font-bold text-[#14263C]">
                {items.length === 0 ? 'התיקייה עדיין ריקה!' : 'אין פריטים בקטגוריה הזו'}
              </h3>
              <p className="text-sm text-[#4B5868] max-w-md mx-auto leading-relaxed">
                לחצי <strong>לחיצה ארוכה</strong> (או על כפתור ה-⭐) על כל סעיף ב<strong>סיכומים</strong>,
                על מושג ב<strong>מילון</strong> או ב<strong>כרטיסיות</strong> — והוא יישמר כאן אוטומטית
                לחזרה ממוקדת לפני המבחן!
              </p>
            </div>
          ) : (
            visibleItems.map((item) => (
              <div
                key={item.id}
                className="rounded-xl bg-[#FAF5E8]/85 border border-[#E2D4B7] p-4 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        item.kind === 'summary'
                          ? 'bg-[#14263C] text-[#F4D38A]'
                          : 'bg-[#2D6A4F]/12 text-[#2D6A4F]'
                      }`}
                    >
                      {item.kind === 'summary' ? 'סיכום' : 'מושג'}
                    </span>
                    {item.meta && (
                      <span className="text-[11px] font-semibold text-[#8A6116]">{item.meta}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    aria-label="הסר מתיקיית חשובים למבחן"
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#B84A39] hover:bg-[#B84A39]/10 transition cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">הסר</span>
                  </button>
                </div>
                <h3 className="font-bold text-base text-[#14263C]">{item.title}</h3>
                <p className="text-sm text-[#243447] leading-relaxed whitespace-pre-line">
                  {item.content}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
