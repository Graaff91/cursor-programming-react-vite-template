export type DayId = string;

export interface TrainingEntry {
  id: string;
  title: string;
  description?: string;
}

export interface DayEntry {
  id: DayId;
  date: string; // ISO date YYYY-MM-DD
  weekdayLabel: string;
  isWorkday: boolean;
  trainings: TrainingEntry[];
}

export interface BatchFillPayload {
  title?: string;
  description?: string;
}

