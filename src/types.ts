export type ActivityCategory = 'Working' | 'Learning' | 'Entertainment' | 'Health';

export interface ScheduledItem {
  id: string;
  title: string;
  category: ActivityCategory;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM (24h format)
  endTime: string; // HH:MM (24h format)
  isRecurring: boolean;
  recurringPattern: 'daily' | 'weekly' | 'none';
}

export interface CompletionRecord {
  // Mapping of itemId -> { [dateStr]: boolean }
  [itemId: string]: {
    [date: string]: boolean;
  };
}

export const CATEGORY_COLORS: Record<ActivityCategory, {
  primary: string;
  badgeBg: string;
  badgeText: string;
  dot: string;
  border: string;
}> = {
  Working: {
    primary: '#ec4899', // pink
    badgeBg: 'bg-pink-50 text-pink-700 border-pink-200',
    badgeText: 'text-pink-700',
    dot: 'bg-pink-500',
    border: 'border-l-4 border-l-pink-500',
  },
  Learning: {
    primary: '#10b981', // green / emerald
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    badgeText: 'text-emerald-700',
    dot: 'bg-emerald-500',
    border: 'border-l-4 border-l-emerald-500',
  },
  Entertainment: {
    primary: '#f97316', // orange
    badgeBg: 'bg-orange-50 text-orange-700 border-orange-200',
    badgeText: 'text-orange-700',
    dot: 'bg-orange-500',
    border: 'border-l-4 border-l-orange-500',
  },
  Health: {
    primary: '#3b82f6', // blue
    badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
    badgeText: 'text-blue-700',
    dot: 'bg-blue-500',
    border: 'border-l-4 border-l-blue-500',
  },
};
