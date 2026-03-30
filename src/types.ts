export type Category = 'Educational' | 'Entertainment' | 'Gaming' | 'Other';

export interface WatchSession {
  id: string;
  kidId: string;
  title: string;
  durationMinutes: number;
  timestamp: string;
  category: Category;
}

export interface Kid {
  id: string;
  name: string;
  avatar: string;
  dailyLimitMinutes: number;
}

export interface AppState {
  kids: Kid[];
  sessions: WatchSession[];
}
