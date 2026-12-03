export type ItemType = 'note' | 'task' | 'reminder';

export interface CalendarItem {
  id: string;
  type: ItemType;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD format
  time?: string; // HH:MM format (optional)
  completed?: boolean; // For tasks and reminders
  color: string; // e.g., 'indigo', 'emerald', 'amber', 'rose', 'blue'
  createdAt: number;
}

export interface DayStats {
  notesCount: number;
  tasksCount: number;
  completedTasksCount: number;
  remindersCount: number;
}
