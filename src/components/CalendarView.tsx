import React, { useMemo } from 'react';
import { CalendarItem } from '../types';
import { generateCalendarGrid, WEEKDAYS, MONTH_NAMES, formatDateString } from '../utils/dateUtils';
import { ChevronLeft, ChevronRight, Calendar, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CalendarViewProps {
  currentDate: Date;
  selectedDateStr: string;
  items: CalendarItem[];
  onSelectDate: (dateStr: string) => void;
  onMonthChange: (newDate: Date) => void;
}

export default function CalendarView({
  currentDate,
  selectedDateStr,
  items,
  onSelectDate,
  onMonthChange
}: CalendarViewProps) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Generate grid cells
  const gridCells = useMemo(() => {
    return generateCalendarGrid(year, month);
  }, [year, month]);

  // Group items by date for quick lookup in the calendar grid cells
  const itemsByDate = useMemo(() => {
    const map: Record<string, { notes: number; tasks: number; completedTasks: number; reminders: number }> = {};
    items.forEach(item => {
      if (!map[item.date]) {
        map[item.date] = { notes: 0, tasks: 0, completedTasks: 0, reminders: 0 };
      }
      if (item.type === 'note') {
        map[item.date].notes++;
      } else if (item.type === 'task') {
        map[item.date].tasks++;
        if (item.completed) {
          map[item.date].completedTasks++;
        }
      } else if (item.type === 'reminder') {
        map[item.date].reminders++;
      }
    });
    return map;
  }, [items]);

  const handlePrevMonth = () => {
    const prev = new Date(year, month - 1, 1);
    onMonthChange(prev);
  };

  const handleNextMonth = () => {
    const next = new Date(year, month + 1, 1);
    onMonthChange(next);
  };

  const handleGoToToday = () => {
    const today = new Date();
    onMonthChange(today);
    onSelectDate(formatDateString(today));
  };

  return (
    <div className="bg-paper border border-ink/10 rounded-2xl p-5 sm:p-6 flex flex-col h-full" id="calendar-view">
      {/* Month Selector & Controls */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-ink/5 text-ink rounded-full border border-ink/10">
            <Calendar className="w-5 h-5 stroke-[1.5]" />
          </div>
          <div>
            <h2 className="text-xl font-black italic text-ink font-serif tracking-tight leading-none">
              {MONTH_NAMES[month]} {year}
            </h2>
            <p className="text-[10px] uppercase font-sans tracking-widest font-bold text-ink/40 mt-1.5">Select a day to organize</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-editorial-beige/40 p-1 rounded-xl border border-ink/5">
          <button
            onClick={handlePrevMonth}
            className="p-1.5 hover:bg-paper rounded-lg text-ink/60 hover:text-ink transition-all hover:shadow-xs"
            title="Previous Month"
            id="btn-prev-month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <button
            onClick={handleGoToToday}
            className="px-3 py-1 font-sans text-[10px] uppercase tracking-widest font-bold hover:bg-paper rounded-lg text-ink/80 hover:text-ink transition-all border border-transparent hover:border-ink/10"
            id="btn-today"
          >
            Today
          </button>

          <button
            onClick={handleNextMonth}
            className="p-1.5 hover:bg-paper rounded-lg text-ink/60 hover:text-ink transition-all hover:shadow-xs"
            title="Next Month"
            id="btn-next-month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Weekdays Header */}
      <div className="grid grid-cols-7 text-center mb-2 font-sans text-[10px] font-bold uppercase tracking-widest opacity-40 text-ink">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="py-2"
          >
            {day[0]}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2 flex-1 min-h-[300px]">
        {gridCells.map(({ date, dateStr, isCurrentMonth, isToday }) => {
          const isSelected = dateStr === selectedDateStr;
          const dateStats = itemsByDate[dateStr];
          
          const hasNotes = dateStats && dateStats.notes > 0;
          const hasTasks = dateStats && dateStats.tasks > 0;
          const hasReminders = dateStats && dateStats.reminders > 0;
          const hasAnyItems = hasNotes || hasTasks || hasReminders;

          // Compute indicators
          return (
            <button
              key={dateStr}
              onClick={() => {
                onSelectDate(dateStr);
                // If clicking an adjacent month day, transition the view to that month!
                if (!isCurrentMonth) {
                  onMonthChange(new Date(date.getFullYear(), date.getMonth(), 1));
                }
              }}
              className={`relative flex flex-col justify-between items-center p-1.5 sm:p-2 rounded-xl aspect-square transition-all focus:outline-hidden group ${
                !isCurrentMonth 
                  ? 'opacity-25 hover:bg-ink/5' 
                  : 'hover:bg-ink/5'
              } ${
                isSelected 
                  ? 'bg-ink/5 ring-1 ring-ink/10' 
                  : ''
              }`}
              id={`day-cell-${dateStr}`}
            >
              {/* Today Underline Indicator */}
              {isToday && !isSelected && (
                <div className="absolute top-1.5 right-1.5 w-1 h-1 rounded-full bg-ink" />
              )}

              {/* Day Number */}
              <span
                className={`text-xs font-bold font-sans flex items-center justify-center w-6 h-6 ${
                  isSelected 
                    ? 'bg-ink text-paper rounded-full shadow-xs' 
                    : isToday 
                      ? 'border border-ink/40 text-ink rounded-full' 
                      : 'text-ink/80'
                }`}
              >
                {date.getDate()}
              </span>

              {/* Visual Indicators/Pills */}
              <div className="flex gap-0.5 justify-center items-center h-1.5 mt-auto w-full">
                {hasNotes && (
                  <motion.span 
                    layoutId={`ind-note-${dateStr}`}
                    className="w-1 h-1 rounded-full bg-emerald-500/80" 
                    title={`${dateStats.notes} Notes`}
                  />
                )}
                {hasTasks && (
                  <motion.span 
                    layoutId={`ind-task-${dateStr}`}
                    className={`w-1 h-1 rounded-full ${
                      dateStats.completedTasks === dateStats.tasks 
                        ? 'bg-ink/20' 
                        : 'bg-ink/75'
                    }`} 
                    title={`${dateStats.completedTasks}/${dateStats.tasks} Tasks completed`}
                  />
                )}
                {hasReminders && (
                  <motion.span 
                    layoutId={`ind-rem-${dateStr}`}
                    className="w-1 h-1 rounded-full bg-rose-500/80" 
                    title={`${dateStats.reminders} Reminders`}
                  />
                )}
              </div>

              {/* Tooltip on Hover showing counts */}
              {hasAnyItems && (
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 bg-ink text-paper text-[10px] font-sans font-bold uppercase tracking-wider rounded px-2 py-1 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 z-20 shadow-md whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    {hasNotes && <span className="text-emerald-300">{dateStats.notes} Notes</span>}
                    {hasTasks && <span className="text-paper/70">{dateStats.completedTasks}/{dateStats.tasks} Tasks</span>}
                    {hasReminders && <span className="text-rose-300">{dateStats.reminders} Reminders</span>}
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-6 pt-4 border-t border-ink/10 flex flex-wrap gap-x-4 gap-y-2 justify-center text-[10px] font-sans font-bold uppercase tracking-widest text-ink/40">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 block" />
          <span>Notes</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-ink block" />
          <span>Tasks</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 block" />
          <span>Reminders</span>
        </div>
        <div className="flex items-center gap-1.5 ml-auto text-[9px]">
          <Sparkles className="w-3.5 h-3.5 text-ink/60 animate-pulse" />
          <span>Click any cell to document</span>
        </div>
      </div>
    </div>
  );
}
