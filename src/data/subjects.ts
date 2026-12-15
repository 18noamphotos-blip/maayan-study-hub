import { Subject } from '../types/study';
import { imperialismTopic } from './history/imperialism';

export const SUBJECTS: Subject[] = [
  {
    id: 'history',
    name: 'היסטוריה',
    icon: 'Compass',
    description: 'אטלס הלמידה של כיתה ט׳ — מסעות, אימפריות ואירועים שעיצבו את העולם המודרני.',
    theme: {
      id: 'vintage-explorer-atlas',
      name: 'אטלס חוקרים מהמאה ה-19',
      bgPage: '#FAF5E8',
      bgCard: '#FFFDF7',
      bgAccentSoft: '#F3E9D2',
      inkPrimary: '#14263C',
      inkSecondary: '#4B5868',
      accentPrimary: '#B8862D',
      accentSecondary: '#B84A39',
      accentSuccess: '#2D6A4F',
      borderColor: '#E2D4B7',
    },
    topics: [imperialismTopic],
  },
  // מקצועות עתידיים יתחברו כאן בצורה מודולרית — כל מקצוע עם ערכת צבעים ונושאים משלו!
];

export const DEFAULT_SUBJECT_ID = 'history';
export const DEFAULT_TOPIC_ID = imperialismTopic.id;
