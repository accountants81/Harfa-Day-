/**
 * Types representing the state of the Day of Arafah Planner
 */

export interface DhikrState {
  count: number;
  limit: number;
  selectedDhikr: string;
}

export interface Task {
  id: string;
  title: string;
  details: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
}

export interface Prayer {
  id: string;
  text: string;
  aminCount: number;
  isCustom: boolean;
}
