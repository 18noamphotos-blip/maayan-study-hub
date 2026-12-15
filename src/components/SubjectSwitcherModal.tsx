import React from 'react';
import { BookMarked, CheckCircle2, Compass, PlusCircle, X } from 'lucide-react';
import { Subject } from '../types/study';

interface SubjectSwitcherModalProps {
  isOpen: boolean;
  subjects: Subject[];
  activeSubjectId: string;
  activeTopicId: string;
  onSelect: (subjectId: string, topicId: string) => void;
  onClose: () => void;
}

export const SubjectSwitcherModal: React.FC<SubjectSwitcherModalProps> = ({
  isOpen,
  subjects,
  activeSubjectId,
  activeTopicId,
  onSelect,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#14263C]/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="atlas-double-border w-full max-w-lg rounded-2xl bg-[#FFFDF7] p-5 sm:p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E2D4B7] pb-3">
          <div className="flex items-center gap-2">
            <BookMarked className="w-5 h-5 text-[#B8862D]" />
            <h2 className="text-xl font-bold text-[#14263C]">מקצועות ומבחנים — האתר של מעיין</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגירה"
            className="rounded-lg p-1.5 text-[#4B5868] hover:bg-[#F3E9D2] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          {subjects.map((sub) => (
            <div
              key={sub.id}
              className="rounded-xl border border-[#E2D4B7] bg-[#FAF5E8]/70 p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-[#14263C]">
                  <Compass className="w-4 h-4 text-[#B8862D]" />
                  <span>{sub.name}</span>
                </div>
                <span className="text-xs rounded-full bg-[#2D6A4F]/12 text-[#2D6A4F] px-2.5 py-0.5 font-bold">
                  פעיל עכשיו
                </span>
              </div>
              <p className="text-xs text-[#4B5868]">{sub.description}</p>
              <div className="space-y-1.5 pt-1">
                {sub.topics.map((t) => {
                  const isActive = sub.id === activeSubjectId && t.id === activeTopicId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        onSelect(sub.id, t.id);
                        onClose();
                      }}
                      className={`w-full text-right rounded-lg px-3 py-2 text-sm font-semibold flex items-center justify-between transition cursor-pointer ${
                        isActive
                          ? 'bg-[#14263C] text-[#FAF5E8]'
                          : 'bg-white border border-[#E2D4B7] text-[#14263C] hover:border-[#B8862D]'
                      }`}
                    >
                      <span>{t.title}</span>
                      {isActive && <CheckCircle2 className="w-4 h-4 text-[#F4D38A] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="rounded-xl border border-dashed border-[#D4A446] bg-[#FFFDF7] p-4 flex items-start gap-3 text-xs sm:text-sm text-[#4B5868]">
            <PlusCircle className="w-5 h-5 text-[#B8862D] shrink-0 mt-0.5" />
            <div>
              <strong className="text-[#14263C]">מוכן למבחנים הבאים של כיתה ט׳!</strong>
              <p className="mt-0.5">
                האתר בנוי בצורה מודולרית — בכל מבחן חדש (היסטוריה, ביולוגיה, אזרחות, ספרות ועוד)
                אפשר להוסיף כאן מקצוע או פרק חדש עם ערכת עיצוב משלו.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
