/**
 * Simple utilities for calendar and date operations
 */

export function getDaysInMonth(year: number, month: number): Date[] {
  const date = new Date(year, month, 1);
  const days: Date[] = [];
  while (date.getMonth() === month) {
    days.push(new Date(date));
    date.setDate(date.getDate() + 1);
  }
  return days;
}

export function formatDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateString(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export interface CalendarGridDay {
  date: Date;
  dateStr: string;
  isCurrentMonth: boolean;
  isToday: boolean;
}

export function generateCalendarGrid(year: number, month: number, weekStart: 'sun' | 'mon' = 'sun'): CalendarGridDay[] {
  const grid: CalendarGridDay[] = [];
  const todayStr = formatDateString(new Date());

  // First day of target month
  const firstDayOfMonth = new Date(year, month, 1);
  // Weekday of the first day (0 = Sunday, 1 = Monday, etc.)
  let startDayOfWeek = firstDayOfMonth.getDay();

  // We want to pad previous month days based on start day of the week setting
  let prevMonthDaysToShow = startDayOfWeek;
  if (weekStart === 'mon') {
    prevMonthDaysToShow = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;
  }
  
  const prevMonthDate = new Date(year, month, 0); // Last day of previous month
  const prevMonthYear = prevMonthDate.getFullYear();
  const prevMonth = prevMonthDate.getMonth();
  const lastDateOfPrevMonth = prevMonthDate.getDate();

  for (let i = prevMonthDaysToShow - 1; i >= 0; i--) {
    const d = new Date(prevMonthYear, prevMonth, lastDateOfPrevMonth - i);
    const dStr = formatDateString(d);
    grid.push({
      date: d,
      dateStr: dStr,
      isCurrentMonth: false,
      isToday: dStr === todayStr,
    });
  }

  // Current month days
  const daysInMonth = getDaysInMonth(year, month);
  daysInMonth.forEach((d) => {
    const dStr = formatDateString(d);
    grid.push({
      date: d,
      dateStr: dStr,
      isCurrentMonth: true,
      isToday: dStr === todayStr,
    });
  });

  // Next month days to pad the grid to a multiple of 7 (usually 35 or 42 cells)
  const remainingCells = (7 - (grid.length % 7)) % 7;
  const nextMonthDate = new Date(year, month + 1, 1);
  const nextMonthYear = nextMonthDate.getFullYear();
  const nextMonth = nextMonthDate.getMonth();

  for (let i = 1; i <= remainingCells || grid.length < 42; i++) {
    // Keep adding until we reach at least 42 cells for visual consistency
    const d = new Date(nextMonthYear, nextMonth, i);
    const dStr = formatDateString(d);
    grid.push({
      date: d,
      dateStr: dStr,
      isCurrentMonth: false,
      isToday: dStr === todayStr,
    });
    // Stop if we have hit 42 grid cells
    if (grid.length === 42) break;
  }

  return grid;
}

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function formatHumanDate(dateStr: string): string {
  const date = parseDateString(dateStr);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}
