import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Play,
  RefreshCw,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import { QuizQuestion, StudyTopic } from '../types/study';

interface BlitzQuizViewProps {
  topic: StudyTopic;
  bestScore: number;
  answeredQuestions: Record<string, boolean>;
  onAnswerQuestion: (questionId: string, isCorrect: boolean) => void;
  onFinishBlitz: (score: number) => void;
}

const BLITZ_SIZE = 7;
const BLITZ_SECONDS = 90;

function pickBlitzQuestions(
  all: QuizQuestion[],
  answered: Record<string, boolean>,
  onlyMistakes: boolean
): QuizQuestion[] {
  const pool = onlyMistakes ? all.filter((q) => answered[q.id] === false) : all;
  const source = pool.length >= 3 ? pool : all;
  return [...source].sort(() => Math.random() - 0.5).slice(0, Math.min(BLITZ_SIZE, source.length));
}

export const BlitzQuizView: React.FC<BlitzQuizViewProps> = ({
  topic,
  bestScore,
  answeredQuestions,
  onAnswerQuestion,
  onFinishBlitz,
}) => {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'finished'>('ready');
  const [useTimer, setUseTimer] = useState(true);
  const [onlyMistakes, setOnlyMistakes] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(BLITZ_SECONDS);

  const mistakeCount = Object.values(answeredQuestions).filter((v) => v === false).length;

  useEffect(() => {
    if (phase !== 'playing' || !useTimer) return;
    if (timeLeft <= 0) {
      setPhase('finished');
      onFinishBlitz(score);
      return;
    }
    const id = window.setInterval(() => {
      setTimeLeft((t) => t - 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, useTimer, timeLeft, score, onFinishBlitz]);

  const startBlitz = () => {
    const picked = pickBlitzQuestions(topic.quizQuestions, answeredQuestions, onlyMistakes);
    setQuestions(picked);
    setIdx(0);
    setSelectedOpt(null);
    setScore(0);
    setTimeLeft(BLITZ_SECONDS);
    setPhase('playing');
  };

  const currentQ = questions[idx];

  const handleChoose = (optIdx: number) => {
    if (selectedOpt !== null || !currentQ) return;
    setSelectedOpt(optIdx);
    const isCorrect = optIdx === currentQ.correctIndex;
    onAnswerQuestion(currentQ.id, isCorrect);
    if (isCorrect) setScore((s) => s + 1);
  };

  const handleNext = () => {
    if (idx + 1 >= questions.length) {
      setPhase('finished');
      onFinishBlitz(score);
    } else {
      setIdx((i) => i + 1);
      setSelectedOpt(null);
    }
  };

  if (phase === 'ready') {
    return (
      <div className="atlas-card rounded-2xl p-6 sm:p-8 max-w-2xl mx-auto text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-[#B84A39]/12 text-[#B84A39] flex items-center justify-center mx-auto">
          <Zap className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#14263C]">מבחן בזק — 7 שאלות מהירות</h2>
          <p className="text-sm sm:text-base text-[#4B5868]">
            אימון קצר וכיפי לבדיקת שליטה בחומר. אחרי כל שאלה תקבלי הסבר ברור ומספר עמוד בספר!
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-sm">
          <label className="inline-flex items-center gap-2 rounded-xl bg-[#FAF5E8] border border-[#E2D4B7] px-4 py-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={useTimer}
              onChange={(e) => setUseTimer(e.target.checked)}
              className="accent-[#14263C] w-4 h-4"
            />
            <Clock className="w-4 h-4 text-[#B8862D]" />
            <span>עם טיימר ({BLITZ_SECONDS} שניות)</span>
          </label>

          {mistakeCount >= 3 && (
            <label className="inline-flex items-center gap-2 rounded-xl bg-[#FAF5E8] border border-[#E2D4B7] px-4 py-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyMistakes}
                onChange={(e) => setOnlyMistakes(e.target.checked)}
                className="accent-[#B84A39] w-4 h-4"
              />
              <span>חזרה על שאלות שטעיתי בהן ({mistakeCount})</span>
            </label>
          )}
        </div>

        {bestScore > 0 && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#2D6A4F]/12 text-[#2D6A4F] px-4 py-1 text-xs font-bold">
            <Trophy className="w-4 h-4" />
            השיא האישי שלך: {bestScore} מתוך {BLITZ_SIZE}
          </div>
        )}

        <div>
          <button
            type="button"
            onClick={startBlitz}
            className="inline-flex items-center gap-2 rounded-xl bg-[#14263C] hover:bg-[#1E3756] text-[#FAF5E8] font-bold px-7 py-3.5 text-base shadow-md transition cursor-pointer"
          >
            <Play className="w-4 h-4" />
            יאללה, מתחילים!
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'finished') {
    const pct = Math.round((score / Math.max(questions.length, 1)) * 100);
    return (
      <div className="atlas-card rounded-2xl p-6 sm:p-8 max-w-xl mx-auto text-center space-y-5">
        <Trophy className="w-12 h-12 text-[#B8862D] mx-auto" />
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#14263C]">
            סיימת את מבחן הבזק!
          </h2>
          <p className="text-4xl font-extrabold text-[#14263C] pt-2">
            {score} / {questions.length} <span className="text-xl text-[#B8862D]">({pct}%)</span>
          </p>
        </div>
        <p className="text-sm sm:text-base text-[#4B5868]">
          {pct >= 85
            ? 'מדהים! השליטה שלך בחומר ממש חזקה.'
            : pct >= 60
              ? 'כל הכבוד! עוד סיבוב אחד או חזרה קצרה על הכרטיסיות ותגיעי ל-100%.'
              : 'התחלה מצוינת! ממליץ לעבור על הסיכומים או הכרטיסיות ואז לנסות שוב.'}
        </p>
        <button
          type="button"
          onClick={startBlitz}
          className="inline-flex items-center gap-2 rounded-xl bg-[#14263C] text-[#FAF5E8] font-bold px-6 py-3 text-sm cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          עוד מבחן בזק (שאלות חדשות)
        </button>
      </div>
    );
  }

  return (
    <div className="atlas-card rounded-2xl p-5 sm:p-7 max-w-2xl mx-auto space-y-5">
      {/* Top Progress Bar */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs sm:text-sm font-bold text-[#14263C]">
          שאלה {idx + 1} מתוך {questions.length}
        </span>
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-[#2D6A4F]/12 text-[#2D6A4F] px-2.5 py-1 text-xs font-bold">
            נכונות: {score}
          </span>
          {useTimer && (
            <span
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${
                timeLeft <= 15
                  ? 'bg-[#B84A39]/15 text-[#B84A39]'
                  : 'bg-[#F3E9D2] text-[#14263C]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              {timeLeft} שנ׳
            </span>
          )}
        </div>
      </div>

      <div className="h-2 w-full rounded-full bg-[#E2D4B7]/60 overflow-hidden">
        <div
          className="h-full bg-[#B8862D] transition-all duration-300"
          style={{ width: `${((idx + 1) / questions.length) * 100}%` }}
        />
      </div>

      {currentQ && (
        <div className="space-y-4">
          {currentQ.sourceExcerpt && (
            <blockquote className="rounded-xl bg-[#F7EFE1] border-r-4 border-[#B8862D] p-3.5 text-sm italic text-[#14263C]">
              {currentQ.sourceExcerpt}
            </blockquote>
          )}

          <h3 className="text-lg sm:text-xl font-bold text-[#14263C] leading-snug">
            {currentQ.question}
          </h3>

          <div className="space-y-2.5">
            {currentQ.options.map((opt, oIdx) => {
              const isSelected = selectedOpt === oIdx;
              const isRight = oIdx === currentQ.correctIndex;
              let style =
                'bg-[#FFFDF7] border-[#E2D4B7] hover:border-[#B8862D] text-[#14263C]';
              if (selectedOpt !== null) {
                if (isRight) {
                  style = 'bg-[#2D6A4F]/12 border-[#2D6A4F] text-[#1D4D37] font-bold';
                } else if (isSelected && !isRight) {
                  style = 'bg-[#B84A39]/12 border-[#B84A39] text-[#8F3223]';
                } else {
                  style = 'bg-[#FFFDF7]/60 border-[#E2D4B7] text-[#4B5868] opacity-70';
                }
              }

              return (
                <button
                  key={oIdx}
                  type="button"
                  disabled={selectedOpt !== null}
                  onClick={() => handleChoose(oIdx)}
                  className={`w-full text-right rounded-xl border p-3.5 text-sm sm:text-[15px] transition flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${style}`}
                >
                  <span>{opt}</span>
                  {selectedOpt !== null && isRight && (
                    <CheckCircle2 className="w-5 h-5 text-[#2D6A4F] shrink-0" />
                  )}
                  {selectedOpt !== null && isSelected && !isRight && (
                    <XCircle className="w-5 h-5 text-[#B84A39] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {selectedOpt !== null && (
            <div className="space-y-3 pt-1">
              <div className="rounded-xl bg-[#FAF5E8] border border-[#E2D4B7] p-4 text-sm text-[#14263C] leading-relaxed">
                <div className="flex items-center justify-between mb-1">
                  <strong className={selectedOpt === currentQ.correctIndex ? 'text-[#2D6A4F]' : 'text-[#B84A39]'}>
                    {selectedOpt === currentQ.correctIndex ? 'תשובה נכונה!' : 'הסבר לתשובה הנכונה:'}
                  </strong>
                  <span className="text-xs font-semibold text-[#B8862D]">{currentQ.pageRef}</span>
                </div>
                <p>{currentQ.explanation}</p>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="w-full rounded-xl bg-[#14263C] hover:bg-[#1E3756] text-[#FAF5E8] font-bold py-3 text-sm sm:text-base transition cursor-pointer"
              >
                {idx + 1 >= questions.length ? 'לצפייה בתוצאה' : 'לשאלה הבאה'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
