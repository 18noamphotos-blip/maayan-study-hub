import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  FileCheck2,
  HelpCircle,
  RefreshCw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { StudyTopic } from '../types/study';

interface SampleExamViewProps {
  topic: StudyTopic;
  onFinishExam: (percent: number) => void;
}

export const SampleExamView: React.FC<SampleExamViewProps> = ({ topic, onFinishExam }) => {
  // Deterministic 10-question MCQ slice for a balanced full exam
  const examMcqs = useMemo(() => topic.quizQuestions.slice(0, 10), [topic.quizQuestions]);

  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [openTexts, setOpenTexts] = useState<Record<string, string>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [revealedModels, setRevealedModels] = useState<Record<string, boolean>>({});
  const [checkedRubrics, setCheckedRubrics] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);

  const mcqCorrectCount = examMcqs.filter((q) => mcqAnswers[q.id] === q.correctIndex).length;
  const mcqPoints = mcqCorrectCount * 4; // 10 questions * 4 pts = 40 pts

  const totalRubricItems = topic.openExamQuestions.reduce(
    (sum, q) => sum + q.rubricPoints.length,
    0
  );
  const checkedRubricCount = Object.values(checkedRubrics).filter(Boolean).length;
  const openPoints =
    totalRubricItems > 0 ? Math.round((checkedRubricCount / totalRubricItems) * 60) : 0;

  const totalScore = mcqPoints + openPoints;

  const handleSubmitExam = () => {
    setSubmitted(true);
    // Automatically reveal all model answers so Maayan can self-grade Part 2
    const allModels: Record<string, boolean> = {};
    topic.openExamQuestions.forEach((q) => {
      allModels[q.id] = true;
    });
    setRevealedModels(allModels);
    onFinishExam(totalScore);
  };

  const handleReset = () => {
    setMcqAnswers({});
    setOpenTexts({});
    setRevealedHints({});
    setRevealedModels({});
    setCheckedRubrics({});
    setSubmitted(false);
  };

  const toggleRubric = (key: string) => {
    setCheckedRubrics((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (submitted) {
        const nextChecked = Object.values(next).filter(Boolean).length;
        const nextOpen = Math.round((nextChecked / Math.max(totalRubricItems, 1)) * 60);
        onFinishExam(mcqPoints + nextOpen);
      }
      return next;
    });
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Exam Header */}
      <div className="atlas-double-border rounded-2xl bg-[#FFFDF7] p-5 sm:p-6 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#B84A39]">
            <FileCheck2 className="w-4 h-4" />
            סימולציית מבחן מלאה • {topic.gradeLevel}
          </div>
          {submitted && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F3E9D2] px-3 py-1.5 text-xs font-bold text-[#14263C] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              אתחלי מבחן מחדש
            </button>
          )}
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-[#14263C]">
          מבחן לדוגמה: {topic.shortTitle}
        </h2>
        <p className="text-sm text-[#4B5868] leading-relaxed">
          חלק א׳: 10 שאלות אמריקאיות (40 נק׳) • חלק ב׳: 5 שאלות פתוחות וניתוח מקור (60 נק׳).
          בסיום תוכלי לראות תשובות לדוגמה ולסמן לעצמך ניקוד לפי צ׳קליסט של מורה!
        </p>
      </div>

      {/* Score Summary Banner (shown after submit) */}
      {submitted && (
        <div className="rounded-2xl bg-[#14263C] text-[#FAF5E8] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-lg">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F4D38A]">
              <Sparkles className="w-4 h-4" />
              ציון משוער (מתעדכן כשאת מסמנת צ׳קליסט בחלק ב׳)
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold">
              {totalScore} / 100
            </div>
            <p className="text-xs sm:text-sm text-[#E7DEC9]/85">
              חלק א׳ (אמריקאי): {mcqPoints}/40 • חלק ב׳ (פתוחות — בדיקה עצמית): {openPoints}/60
            </p>
          </div>
          <div className="text-sm text-[#F4D38A] max-w-xs">
            {totalScore >= 85
              ? 'ציון מעולה! את מוכנה לגמרי למבחן.'
              : 'עברי על השאלות הפתוחות למטה וסמני כל נקודה שכללת בתשובה שלך כדי לקבל ציון מדויק!'}
          </div>
        </div>
      )}

      {/* PART 1: MCQs */}
      <section className="space-y-4">
        <h3 className="text-xl font-bold text-[#14263C] flex items-center gap-2">
          <span className="rounded-lg bg-[#14263C] text-[#F4D38A] px-2.5 py-0.5 text-sm font-sans">
            חלק א׳
          </span>
          שאלות רב-ברירה (10 שאלות • 40 נקודות)
        </h3>

        {examMcqs.map((q, qIdx) => {
          const chosen = mcqAnswers[q.id];
          return (
            <div key={q.id} className="atlas-card rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <p className="font-bold text-sm sm:text-base text-[#14263C]">
                  {qIdx + 1}. {q.question}
                </p>
                <span className="text-xs text-[#B8862D] font-semibold shrink-0">{q.pageRef}</span>
              </div>

              {q.sourceExcerpt && (
                <blockquote className="rounded-lg bg-[#F7EFE1] border-r-3 border-[#B8862D] p-3 text-xs sm:text-sm italic text-[#14263C]">
                  {q.sourceExcerpt}
                </blockquote>
              )}

              <div className="grid grid-cols-1 gap-2">
                {q.options.map((opt, oIdx) => {
                  const isSelected = chosen === oIdx;
                  const isRight = oIdx === q.correctIndex;
                  let cls = 'bg-[#FAF5E8]/60 border-[#E2D4B7] text-[#14263C] hover:border-[#B8862D]';
                  if (!submitted && isSelected) {
                    cls = 'bg-[#14263C] border-[#14263C] text-[#FAF5E8] font-semibold';
                  } else if (submitted) {
                    if (isRight) {
                      cls = 'bg-[#2D6A4F]/12 border-[#2D6A4F] text-[#1D4D37] font-bold';
                    } else if (isSelected && !isRight) {
                      cls = 'bg-[#B84A39]/12 border-[#B84A39] text-[#8F3223]';
                    } else {
                      cls = 'bg-white/60 border-[#E2D4B7] text-[#4B5868] opacity-70';
                    }
                  }
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => setMcqAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                      className={`text-right rounded-xl border p-3 text-sm transition flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <span>{opt}</span>
                      {submitted && isRight && <CheckCircle2 className="w-4 h-4 text-[#2D6A4F] shrink-0" />}
                      {submitted && isSelected && !isRight && <XCircle className="w-4 h-4 text-[#B84A39] shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <p className="text-xs sm:text-sm text-[#4B5868] bg-[#FAF5E8] rounded-lg p-2.5 border border-[#E2D4B7]">
                  <strong className="text-[#14263C]">הסבר: </strong>
                  {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </section>

      {/* PART 2: Open-Ended Questions with Self-Grading Rubric */}
      <section className="space-y-4">
        <h3 className="text-xl font-bold text-[#14263C] flex items-center gap-2">
          <span className="rounded-lg bg-[#B84A39] text-white px-2.5 py-0.5 text-sm font-sans">
            חלק ב׳
          </span>
          שאלות פתוחות וניתוח מקור (5 שאלות • 60 נקודות)
        </h3>

        {topic.openExamQuestions.map((oq, idx) => {
          const showHint = !!revealedHints[oq.id];
          const showModel = !!revealedModels[oq.id];
          return (
            <div key={oq.id} className="atlas-card rounded-2xl p-4 sm:p-5 space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <p className="font-bold text-sm sm:text-base text-[#14263C] leading-relaxed">
                  שאלה {idx + 1}: {oq.prompt}
                </p>
              </div>

              {oq.sourceBox && (
                <div className="rounded-xl bg-[#F7EFE1] border-r-4 border-[#B84A39] p-3.5 space-y-1">
                  <div className="text-xs font-bold text-[#B84A39]">{oq.sourceBox.title}</div>
                  <p className="text-sm italic text-[#14263C] leading-relaxed">{oq.sourceBox.text}</p>
                </div>
              )}

              <textarea
                rows={4}
                value={openTexts[oq.id] || ''}
                onChange={(e) => setOpenTexts((prev) => ({ ...prev, [oq.id]: e.target.value }))}
                placeholder="כתבי כאן את התשובה שלך בנקודות או במשפטים מלאים (בדיוק כמו במחברת המבחן)..."
                className="w-full rounded-xl border border-[#E2D4B7] bg-[#FFFDF7] p-3 text-sm text-[#14263C] focus:outline-none focus:border-[#B8862D] leading-relaxed"
              />

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setRevealedHints((prev) => ({ ...prev, [oq.id]: !prev[oq.id] }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFF6DF] border border-[#D4A446]/50 px-3 py-1.5 text-xs font-bold text-[#7A5410] cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  {showHint ? 'הסתירי רמז' : 'צריכה רמז?'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setRevealedModels((prev) => ({ ...prev, [oq.id]: !prev[oq.id] }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#14263C]/8 border border-[#14263C]/20 px-3 py-1.5 text-xs font-bold text-[#14263C] cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {showModel ? 'הסתירי תשובה לדוגמה' : 'הציגי תשובה לדוגמה + צ׳קליסט'}
                </button>
              </div>

              {showHint && (
                <div className="rounded-lg bg-[#FFF6DF] border border-[#D4A446]/50 p-3 text-xs sm:text-sm text-[#5C3F0A]">
                  <strong>רמז: </strong>
                  {oq.hint}
                </div>
              )}

              {showModel && (
                <div className="rounded-xl bg-[#2D6A4F]/6 border border-[#2D6A4F]/30 p-4 space-y-3">
                  <div>
                    <div className="text-xs font-bold text-[#2D6A4F] mb-1">תשובה לדוגמה ל-100%:</div>
                    <p className="text-sm text-[#14263C] leading-relaxed">{oq.modelAnswer}</p>
                  </div>
                  <div className="border-t border-[#2D6A4F]/20 pt-2.5 space-y-1.5">
                    <div className="text-xs font-bold text-[#14263C]">
                      בדקי את עצמך (סמני כל סעיף שכללת בתשובה שלך):
                    </div>
                    {oq.rubricPoints.map((pt, rIdx) => {
                      const key = `${oq.id}-${rIdx}`;
                      return (
                        <label
                          key={key}
                          className="flex items-start gap-2 text-xs sm:text-sm text-[#243447] cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={!!checkedRubrics[key]}
                            onChange={() => toggleRubric(key)}
                            className="accent-[#2D6A4F] mt-1 w-4 h-4 shrink-0"
                          />
                          <span>{pt}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* Submit Exam Button */}
      {!submitted && (
        <div className="text-center pt-2">
          <button
            type="button"
            onClick={handleSubmitExam}
            className="inline-flex items-center gap-2 rounded-xl bg-[#14263C] hover:bg-[#1E3756] text-[#FAF5E8] font-bold px-8 py-3.5 text-base shadow-lg transition cursor-pointer"
          >
            <FileCheck2 className="w-5 h-5" />
            הגישי מבחן לבדיקה
          </button>
        </div>
      )}
    </div>
  );
};
