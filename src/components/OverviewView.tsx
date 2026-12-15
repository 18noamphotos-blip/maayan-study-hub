import React from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  FileCheck2,
  Flame,
  Gamepad2,
  Layers,
  Sparkles,
  Zap,
} from 'lucide-react';
import { StudyMode, StudyTopic, TopicProgress } from '../types/study';

interface OverviewViewProps {
  topic: StudyTopic;
  progress: TopicProgress;
  onNavigate: (mode: StudyMode) => void;
}

function getExplorerRank(xp: number): { title: string; nextXp: number; badge: string } {
  if (xp >= 350) return { title: 'חוקרת אימפריות בכירה', nextXp: 500, badge: '🏆' };
  if (xp >= 200) return { title: 'קרטוגרפית מצטיינת', nextXp: 350, badge: '🧭' };
  if (xp >= 90) return { title: 'סיירת היסטוריה', nextXp: 200, badge: '🗺️' };
  return { title: 'חוקרת מתחילה', nextXp: 90, badge: '📜' };
}

export const OverviewView: React.FC<OverviewViewProps> = ({ topic, progress, onNavigate }) => {
  const totalSections = topic.sections.length;
  const completedSections = progress.completedSections.length;
  const totalCards = topic.flashcards.length;
  const masteredCards = Object.values(progress.cardMastery).filter((v) => v === 'mastered').length;
  const answeredCorrect = Object.values(progress.answeredQuestions).filter(Boolean).length;
  const totalQuestions = topic.quizQuestions.length;

  const readinessPercent = Math.min(
    100,
    Math.round(
      (completedSections / Math.max(totalSections, 1)) * 35 +
        (masteredCards / Math.max(totalCards, 1)) * 30 +
        (answeredCorrect / Math.max(totalQuestions, 1)) * 20 +
        (progress.examBestPercent / 100) * 15
    )
  );

  const rank = getExplorerRank(progress.xp);

  const nextAction: { label: string; desc: string; mode: StudyMode } =
    completedSections < totalSections
      ? {
          label: `המשיכי לסיכום פרק ${completedSections + 1}`,
          desc: 'קריאה קצרה בשפה פשוטה + טריק לזיכרון ושאלת בדיקה',
          mode: 'summaries',
        }
      : masteredCards < Math.ceil(totalCards * 0.7)
        ? {
            label: 'חזקי מושגים בכרטיסיות',
            desc: `שלטת ב-${masteredCards} מתוך ${totalCards} כרטיסיות — עוד קצת ואת שם!`,
            mode: 'flashcards',
          }
        : progress.blitzAttempts === 0
          ? {
              label: 'בואי ננסה מבחן בזק מהיר',
              desc: '7 שאלות קצרות לחימום הזיכרון לפני המבחן המלא',
              mode: 'blitz',
            }
          : {
              label: 'מוכנה למבחן לדוגמה מלא?',
              desc: '10 שאלות אמריקאיות + 5 שאלות פתוחות עם בדיקה עצמית',
              mode: 'exam',
            };

  const quickModes: {
    mode: StudyMode;
    title: string;
    subtitle: string;
    stat: string;
    icon: React.ReactNode;
    accent: string;
  }[] = [
    {
      mode: 'summaries',
      title: 'סיכומים בשפה פשוטה',
      subtitle: '6 פרקים קצרים + טריקים לזיכרון וטבלאות השוואה',
      stat: `${completedSections}/${totalSections} פרקים`,
      icon: <BookOpen className="w-5 h-5" />,
      accent: 'bg-[#14263C] text-[#FAF5E8]',
    },
    {
      mode: 'flashcards',
      title: 'כרטיסיות שינון חכמות',
      subtitle: 'מושגים, אישים ומקורות עם חזרה מרווחת',
      stat: `${masteredCards}/${totalCards} שולטת`,
      icon: <Layers className="w-5 h-5" />,
      accent: 'bg-[#B8862D] text-white',
    },
    {
      mode: 'games',
      title: 'ציר זמן ומשחקי זיכרון',
      subtitle: 'ציר זמן 1807–1906, משחק התאמות ובלש מקורות',
      stat: progress.matchBestTimeSec ? `שיא: ${progress.matchBestTimeSec} שנ׳` : '3 משחקים',
      icon: <Gamepad2 className="w-5 h-5" />,
      accent: 'bg-[#2D6A4F] text-white',
    },
    {
      mode: 'blitz',
      title: 'מבחן בזק מהיר',
      subtitle: '7 שאלות זריזות עם הסבר מיידי ומספר עמוד',
      stat: progress.blitzAttempts > 0 ? `שיא: ${progress.blitzBestScore}/7` : 'מוכן להזנקה',
      icon: <Zap className="w-5 h-5" />,
      accent: 'bg-[#B84A39] text-white',
    },
    {
      mode: 'exam',
      title: 'מבחן לדוגמה מלא',
      subtitle: 'שאלות אמריקאיות + שאלות פתוחות וצ׳קליסט ניקוד',
      stat: progress.examBestPercent > 0 ? `ציון שיא: ${progress.examBestPercent}%` : 'סימולציה מלאה',
      icon: <FileCheck2 className="w-5 h-5" />,
      accent: 'bg-[#3A4F66] text-white',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Vintage Explorer Atlas Hero Banner */}
      <section className="atlas-double-border relative overflow-hidden rounded-2xl bg-gradient-to-bl from-[#14263C] via-[#1C334E] to-[#112033] text-[#FAF5E8] p-5 sm:p-7">
        {/* Subtle Decorative Compass SVG */}
        <svg
          aria-hidden="true"
          viewBox="0 0 200 200"
          className="pointer-events-none absolute -left-10 -bottom-10 w-52 h-52 sm:w-64 sm:h-64 opacity-10 text-[#D4A446]"
        >
          <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx="100" cy="100" r="72" fill="none" stroke="currentColor" strokeWidth="1" />
          <polygon points="100,12 114,86 188,100 114,114 100,188 86,114 12,100 86,86" fill="currentColor" />
        </svg>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex flex-wrap items-center gap-2 text-xs font-medium tracking-wide">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D4A446]/20 border border-[#D4A446]/40 px-3 py-1 text-[#F4D38A]">
                <Compass className="w-3.5 h-3.5" />
                {topic.textbookRef}
              </span>
              {topic.examDate && (
                <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[#FAF5E8]/90">
                  מבחן: {topic.examDate}
                </span>
              )}
              <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[#FAF5E8]/90">
                {topic.gradeLevel}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight text-[#FFFDF7]">
              {topic.title}
            </h1>

            <p className="text-sm sm:text-base text-[#E7DEC9]/90 leading-relaxed">
              {topic.heroTagline}
            </p>

            {/* Recommended Next Step CTA */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate(nextAction.mode)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#D4A446] hover:bg-[#E1B459] text-[#14263C] font-bold px-5 py-3 text-sm sm:text-base shadow-md transition cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                {nextAction.label}
              </button>
              <span className="text-xs sm:text-sm text-[#E7DEC9]/80">{nextAction.desc}</span>
            </div>
          </div>

          {/* Readiness Gauge Card */}
          <div className="shrink-0 rounded-2xl bg-white/8 border border-white/15 backdrop-blur-sm p-4 sm:p-5 w-full lg:w-64 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#F4D38A]">מוכנות למבחן</span>
              <span className="text-xs text-[#FAF5E8]/80">{progress.xp} נק׳ מסע</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold text-white">{readinessPercent}%</span>
              <span className="text-xs text-[#E7DEC9]/80">
                {readinessPercent >= 80
                  ? 'אלופה! מוכנה למבחן'
                  : readinessPercent >= 45
                    ? 'מתקדמת מעולה'
                    : 'יאללה, מתחילים!'}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#F4D38A] to-[#D4A446] transition-all duration-500"
                style={{ width: `${Math.max(4, readinessPercent)}%` }}
              />
            </div>
            <div className="flex items-center gap-2 pt-1 text-xs text-[#F4D38A]">
              <Award className="w-4 h-4 shrink-0" />
              <span>
                דרגה: <strong>{rank.badge} {rank.title}</strong>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Study Modes Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-bold text-[#14263C]">תחנות הלמידה שלך</h2>
          <span className="text-xs text-[#4B5868]">בחרי איך בא לך לתרגל עכשיו</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {quickModes.map((item) => (
            <button
              key={item.mode}
              type="button"
              onClick={() => onNavigate(item.mode)}
              className="atlas-card group text-right rounded-2xl p-4 sm:p-5 hover:border-[#B8862D] hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${item.accent}`}>
                  {item.icon}
                </div>
                <span className="text-xs font-semibold rounded-full bg-[#F3E9D2] text-[#14263C] px-2.5 py-1 border border-[#E2D4B7]">
                  {item.stat}
                </span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#14263C] group-hover:text-[#B84A39] transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-[#4B5868] mt-1 leading-snug">{item.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3-Minute Cheat Sheet before the Exam */}
      <section className="atlas-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#E2D4B7] pb-3">
          <div className="w-9 h-9 rounded-xl bg-[#B84A39]/12 text-[#B84A39] flex items-center justify-center">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#14263C]">דף זהב — מה שחייבים לזכור ב-3 דקות</h2>
            <p className="text-xs sm:text-sm text-[#4B5868]">
              תקציר העוגנים הכי חשובים לחזרה מהירה בערב שלפני או בדרך לכיתה
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topic.cheatSheet.map((box, idx) => (
            <div
              key={idx}
              className="rounded-xl bg-[#FAF5E8]/80 border border-[#E2D4B7] p-4 space-y-2.5"
            >
              <h3 className="font-bold text-base text-[#14263C] flex items-center gap-1.5">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#14263C] text-[#F4D38A] text-xs font-sans">
                  {idx + 1}
                </span>
                {box.title}
              </h3>
              <ul className="space-y-2 text-sm text-[#2C3B4E] leading-relaxed">
                {box.points.map((pt, pIdx) => (
                  <li key={pIdx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2D6A4F] shrink-0 mt-1" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
