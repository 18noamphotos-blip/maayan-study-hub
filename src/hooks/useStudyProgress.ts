import { useCallback, useEffect, useState } from 'react';
import { CardMastery, SavedItem, TopicProgress } from '../types/study';

const STORAGE_PREFIX = 'maayan-study-hub:v1:';

const DEFAULT_PROGRESS: TopicProgress = {
  completedSections: [],
  cardMastery: {},
  blitzBestScore: 0,
  blitzAttempts: 0,
  answeredQuestions: {},
  examBestPercent: 0,
  matchBestTimeSec: null,
  savedItems: [],
  xp: 0,
};

function loadProgress(topicId: string): TopicProgress {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${topicId}`);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<TopicProgress>;
    return { ...DEFAULT_PROGRESS, ...parsed };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useStudyProgress(topicId: string) {
  const [progress, setProgress] = useState<TopicProgress>(() => loadProgress(topicId));

  useEffect(() => {
    setProgress(loadProgress(topicId));
  }, [topicId]);

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${topicId}`, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [topicId, progress]);

  const markSectionComplete = useCallback((sectionId: string) => {
    setProgress((prev) => {
      if (prev.completedSections.includes(sectionId)) return prev;
      return {
        ...prev,
        completedSections: [...prev.completedSections, sectionId],
        xp: prev.xp + 25,
      };
    });
  }, []);

  const rateFlashcard = useCallback((cardId: string, rating: CardMastery) => {
    setProgress((prev) => {
      const prevRating = prev.cardMastery[cardId];
      const xpGain = rating === 'mastered' && prevRating !== 'mastered' ? 10 : 2;
      return {
        ...prev,
        cardMastery: {
          ...prev.cardMastery,
          [cardId]: rating,
        },
        xp: prev.xp + xpGain,
      };
    });
  }, []);

  const recordQuestionAnswer = useCallback((questionId: string, isCorrect: boolean) => {
    setProgress((prev) => ({
      ...prev,
      answeredQuestions: {
        ...prev.answeredQuestions,
        [questionId]: isCorrect,
      },
      xp: prev.xp + (isCorrect ? 8 : 2),
    }));
  }, []);

  const recordBlitzFinish = useCallback((score: number) => {
    setProgress((prev) => ({
      ...prev,
      blitzAttempts: prev.blitzAttempts + 1,
      blitzBestScore: Math.max(prev.blitzBestScore, score),
      xp: prev.xp + 20,
    }));
  }, []);

  const recordExamFinish = useCallback((percent: number) => {
    setProgress((prev) => ({
      ...prev,
      examBestPercent: Math.max(prev.examBestPercent, percent),
      xp: prev.xp + 40,
    }));
  }, []);

  const recordMatchFinish = useCallback((seconds: number) => {
    setProgress((prev) => ({
      ...prev,
      matchBestTimeSec:
        prev.matchBestTimeSec === null ? seconds : Math.min(prev.matchBestTimeSec, seconds),
      xp: prev.xp + 20,
    }));
  }, []);

  const toggleSavedItem = useCallback((item: Omit<SavedItem, 'savedAt'>): boolean => {
    let added = false;
    setProgress((prev) => {
      const exists = prev.savedItems.some((s) => s.id === item.id);
      if (exists) {
        added = false;
        return {
          ...prev,
          savedItems: prev.savedItems.filter((s) => s.id !== item.id),
        };
      }
      added = true;
      return {
        ...prev,
        savedItems: [{ ...item, savedAt: Date.now() }, ...prev.savedItems],
      };
    });
    return added;
  }, []);

  const removeSavedItem = useCallback((itemId: string) => {
    setProgress((prev) => ({
      ...prev,
      savedItems: prev.savedItems.filter((s) => s.id !== itemId),
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  return {
    progress,
    markSectionComplete,
    rateFlashcard,
    recordQuestionAnswer,
    recordBlitzFinish,
    recordExamFinish,
    recordMatchFinish,
    toggleSavedItem,
    removeSavedItem,
    resetProgress,
  };
}
