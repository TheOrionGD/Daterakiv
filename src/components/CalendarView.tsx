import React, { useMemo, useState, useEffect } from 'react';
import { CalendarItem } from '../types';
import { generateCalendarGrid, formatDateString } from '../utils/dateUtils';
import { ChevronLeft, ChevronRight, Calendar, Sparkles, Clock, Play, Pause, RotateCcw, Save } from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { t, getLocalizedWeekdays, getLocalizedMonthNames } from '../utils/i18n';

interface CalendarViewProps {
  currentDate: Date;
  selectedDateStr: string;
  items: CalendarItem[];
  onSelectDate: (dateStr: string) => void;
  onMonthChange: (newDate: Date) => void;
}

type CalendarSubView = 'month' | 'week' | 'day' | 'list';
type ClockMode = 'realtime' | 'stopwatch';

export default function CalendarView({
  currentDate,
  selectedDateStr,
  items,
  onSelectDate,
  onMonthChange
}: CalendarViewProps) {
  const { activeProfile, addItem } = useProfile();
  if (!activeProfile) return null; // Safe guard onboarding state

  const lang = activeProfile.settings.language;
  const weekStart = activeProfile.settings.weekStart;

  const [subView, setSubView] = useState<CalendarSubView>('month');
  
  // Real-Time Clock State
  const [liveTime, setLiveTime] = useState<string>(t('clock', lang));
  
  // Clock mode toggle (realtime vs stopwatch)
  const [clockMode, setClockMode] = useState<ClockMode>('realtime');
  
  // Stopwatch State
  const [stopwatchTime, setStopwatchTime] = useState<number>(0);
  const [isStopwatchRunning, setIsStopwatchRunning] = useState<boolean>(false);
  const [showLogInput, setShowLogInput] = useState<boolean>(false);
  const [logTitle, setLogTitle] = useState<string>('');
  const [logType, setLogType] = useState<'task' | 'note'>('task');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Ticking Real-Time Clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const format = activeProfile.settings.timeFormat;
      if (format === '24h') {
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const ss = String(now.getSeconds()).padStart(2, '0');
        setLiveTime(`${hh}:${mm}:${ss}`);
      } else {
        let hhInt = now.getHours();
        const ampm = hhInt >= 12 ? 'PM' : 'AM';
        hhInt = hhInt % 12 || 12;
        const hh = String(hhInt).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const ss = String(now.getSeconds()).padStart(2, '0');
        setLiveTime(`${hh}:${mm}:${ss} ${ampm}`);
      }
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, [activeProfile.settings.timeFormat]);

  // Stopwatch ticking logic
  useEffect(() => {
    if (!isStopwatchRunning) return;
    const interval = setInterval(() => {
      setStopwatchTime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isStopwatchRunning]);

  const formatStopwatch = (totalSeconds: number) => {
    const hh = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
    const mm = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
    const ss = String(totalSeconds % 60).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  };

  const handleStopwatchLog = () => {
    setIsStopwatchRunning(false);
    setLogTitle(`Timed Session (${formatStopwatch(stopwatchTime)})`);
    setShowLogInput(true);
  };

  const handleSaveStopwatchLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logTitle.trim()) return;

    addItem({
      type: logType,
      title: logTitle.trim(),
      description: `Session duration: ${formatStopwatch(stopwatchTime)}. Logged from Daterakiv Chronometer.`,
      date: selectedDateStr,
      completed: logType === 'task' ? false : undefined,
      color: logType === 'task' ? 'indigo' : 'emerald'
    });

    // Reset stopwatch log state
    setShowLogInput(false);
    setStopwatchTime(0);
  };

  // Generate grid cells
  const gridCells = useMemo(() => {
    return generateCalendarGrid(year, month, weekStart);
  }, [year, month, weekStart]);

  // Shift weekday header names based on weekStart configuration
  const shiftedWeekdays = useMemo(() => {
    const rawWeekdays = getLocalizedWeekdays(lang);
    if (weekStart === 'mon') {
      return [...rawWeekdays.slice(1), rawWeekdays[0]];
    }
    return rawWeekdays;
  }, [lang, weekStart]);

  // Group items by date for lookup
  const itemsByDate = useMemo(() => {
    const map: Record<string, { notes: number; tasks: number; completedTasks: number; reminders: number; all: CalendarItem[] }> = {};
    items.forEach(item => {
      if (!map[item.date]) {
        map[item.date] = { notes: 0, tasks: 0, completedTasks: 0, reminders: 0, all: [] };
      }
      map[item.date].all.push(item);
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

  // WEEK VIEW: extract the row of 7 cells containing the selected date
  const weekCells = useMemo(() => {
    const selectedIndex = gridCells.findIndex(cell => cell.dateStr === selectedDateStr);
    if (selectedIndex === -1) {
      return gridCells.slice(0, 7);
    }
    const rowStart = Math.floor(selectedIndex / 7) * 7;
    return gridCells.slice(rowStart, rowStart + 7);
  }, [gridCells, selectedDateStr]);

  // DAY VIEW: hourly slots layout (08:00 to 20:00 + unscheduled)
  const daySchedule = useMemo(() => {
    const dayItems = itemsByDate[selectedDateStr]?.all || [];
    const scheduled: Record<string, CalendarItem[]> = {};
    const unscheduled: CalendarItem[] = [];

    dayItems.forEach(item => {
      if (item.time) {
        const hour = item.time.split(':')[0] + ':00';
        if (!scheduled[hour]) scheduled[hour] = [];
        scheduled[hour].push(item);
      } else {
        unscheduled.push(item);
      }
    });

    return { scheduled, unscheduled };
  }, [itemsByDate, selectedDateStr]);

  // LIST VIEW: all items for current active month, sorted by date
  const monthItemsList = useMemo(() => {
    const activeMonthStr = `${year}-${String(month + 1).padStart(2, '0')}`;
    return items
      .filter(item => item.date.startsWith(activeMonthStr))
      .sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''));
  }, [items, year, month]);

  const renderMonthView = () => (
    <div className="grid grid-cols-7 gap-0.5 sm:gap-1 flex-1 min-h-[200px] sm:min-h-[220px] max-w-md mx-auto w-full">
      {gridCells.map(({ date, dateStr, isCurrentMonth, isToday }) => {
        const isSelected = dateStr === selectedDateStr;
        const dateStats = itemsByDate[dateStr];
        
        const hasNotes = dateStats && dateStats.notes > 0;
        const hasTasks = dateStats && dateStats.tasks > 0;
        const hasReminders = dateStats && dateStats.reminders > 0;

        return (
          <button
            key={dateStr}
            onClick={() => {
              onSelectDate(dateStr);
              if (!isCurrentMonth) {
                onMonthChange(new Date(date.getFullYear(), date.getMonth(), 1));
              }
            }}
            className={`relative flex flex-col justify-between items-center p-0.5 sm:p-1 rounded-lg aspect-square transition-all outline-hidden border border-transparent ${
              !isCurrentMonth ? 'opacity-25 hover:bg-ink/5' : 'hover:bg-ink/5'
            } ${isSelected ? 'bg-accent-light border-accent/25 ring-1 ring-accent' : ''}`}
            id={`day-cell-${dateStr}`}
          >
            {isToday && !isSelected && (
              <div className="absolute top-1 right-1 w-1 h-1 rounded-full bg-accent animate-pulse" />
            )}

            {/* Reduced cell day number size to fit on mobile perfectly */}
            <span
              className={`text-[8.5px] sm:text-[10px] font-black font-sans flex items-center justify-center w-5 h-5 sm:w-5.5 sm:h-5.5 ${
                isSelected 
                  ? 'bg-accent text-paper rounded-full shadow-xs' 
                  : isToday 
                    ? 'border border-accent text-accent rounded-full font-extrabold' 
                    : 'text-ink/80'
              }`}
            >
              {date.getDate()}
            </span>

            {/* Indicators */}
            <div className="flex gap-0.5 justify-center items-center h-1 mt-auto w-full">
              {hasNotes && (
                <span className="w-1 h-1 rounded-full bg-emerald-500" />
              )}
              {hasTasks && (
                <span className={`w-1 h-1 rounded-full ${dateStats.completedTasks === dateStats.tasks ? 'bg-ink/20' : 'bg-ink'}`} />
              )}
              {hasReminders && (
                <span className="w-1 h-1 rounded-full bg-rose-500" />
              )}
            </div>
          </button>
        );
      })}
    </div>
  );

  const renderWeekView = () => (
    <div className="grid grid-cols-7 gap-1 flex-1 items-center min-h-[90px] sm:min-h-[100px] max-w-md mx-auto w-full">
      {weekCells.map(({ date, dateStr, isCurrentMonth, isToday }) => {
        const isSelected = dateStr === selectedDateStr;
        const dateStats = itemsByDate[dateStr];
        
        const hasNotes = dateStats && dateStats.notes > 0;
        const hasTasks = dateStats && dateStats.tasks > 0;
        const hasReminders = dateStats && dateStats.reminders > 0;

        return (
          <button
            key={dateStr}
            onClick={() => {
              onSelectDate(dateStr);
              if (!isCurrentMonth) {
                onMonthChange(new Date(date.getFullYear(), date.getMonth(), 1));
              }
            }}
            className={`relative flex flex-col justify-between items-center py-2 px-0.5 rounded-xl aspect-square transition-all border outline-hidden ${
              isSelected 
                ? 'bg-accent-light border-accent ring-1 ring-accent' 
                : 'border-ink/10 hover:border-ink/20 hover:bg-ink/5'
            }`}
            id={`week-cell-${dateStr}`}
          >
            <span className="text-[8px] font-sans font-bold uppercase tracking-widest text-ink/40 select-none">
              {shiftedWeekdays[weekCells.indexOf({ date, dateStr, isCurrentMonth, isToday })]}
            </span>
            <span
              className={`text-[8.5px] sm:text-[10px] font-black font-sans flex items-center justify-center w-5 h-5 sm:w-5.5 sm:h-5.5 ${
                isSelected 
                  ? 'bg-accent text-paper rounded-full' 
                  : isToday 
                    ? 'border border-accent text-accent rounded-full font-black' 
                    : 'text-ink font-bold'
              }`}
            >
              {date.getDate()}
            </span>
            <div className="flex gap-0.5 justify-center items-center h-1 w-full mt-0.5">
              {hasNotes && <span className="w-1 h-1 rounded-full bg-emerald-500" />}
              {hasTasks && <span className="w-1 h-1 rounded-full bg-ink" />}
              {hasReminders && <span className="w-1 h-1 rounded-full bg-rose-500" />}
            </div>
          </button>
        );
      })}
    </div>
  );

  const renderDayView = () => {
    const hours = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];
    const { scheduled, unscheduled } = daySchedule;

    return (
      <div className="flex-1 overflow-y-auto space-y-3 max-h-[220px] sm:max-h-[300px] font-sans px-1" id="day-view-timeline">
        {unscheduled.length > 0 && (
          <div className="border border-dashed border-ink/15 rounded-xl p-3 bg-editorial-beige/10">
            <h4 className="text-[9px] font-bold uppercase tracking-widest text-ink/40 mb-2">
              {t('unscheduled', lang)} / {t('allDay', lang)}
            </h4>
            <div className="space-y-1.5">
              {unscheduled.map(item => (
                <div key={item.id} className="text-xs font-bold text-ink bg-paper border border-ink/10 px-3 py-1.5 rounded-lg flex justify-between items-center">
                  <span>{item.title}</span>
                  <span className="text-[8px] uppercase tracking-wider text-ink/40 bg-ink/5 px-1.5 rounded">{t(item.type, lang)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-2">
          {hours.map(hour => {
            const slotItems = scheduled[hour] || [];
            return (
              <div key={hour} className="flex gap-4 items-start border-b border-ink/5 pb-2">
                <span className="text-[10px] font-bold text-ink/40 w-10 mt-1">{hour}</span>
                <div className="flex-1 space-y-1">
                  {slotItems.length > 0 ? (
                    slotItems.map(item => (
                      <div key={item.id} className="text-xs bg-paper border border-ink/10 rounded-lg p-2 flex justify-between items-center shadow-xs">
                        <div>
                          <p className="font-bold text-ink leading-tight">{item.title}</p>
                          <p className="text-[8px] text-ink/50 mt-0.5">{item.time}</p>
                        </div>
                        <span className={`text-[8px] uppercase font-black tracking-widest bg-ink/5 text-ink/65 border border-ink/10 rounded px-1.5`}>
                          {t(item.type, lang)}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="h-6 border border-dashed border-ink/5 rounded-lg flex items-center px-3" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderListView = () => (
    <div className="flex-1 overflow-y-auto max-h-[220px] sm:max-h-[300px] space-y-4 px-1 font-sans">
      {monthItemsList.length > 0 ? (
        <div className="space-y-2">
          {monthItemsList.map(item => (
            <div
              key={item.id}
              onClick={() => onSelectDate(item.date)}
              className="flex justify-between items-center border border-ink/10 hover:border-accent p-2.5 bg-paper rounded-xl cursor-pointer transition-all"
            >
              <div className="space-y-1">
                <p className="text-xs font-bold text-ink leading-tight">{item.title}</p>
                <div className="text-[9px] uppercase tracking-widest font-bold text-ink/40 flex gap-2">
                  <span>{item.date}</span>
                  {item.time && <span>{item.time}</span>}
                </div>
              </div>
              <span className={`text-[9px] uppercase font-black tracking-widest bg-accent-light text-accent border border-accent/25 rounded-md px-2 py-0.5`}>
                {t(item.type, lang)}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-8 text-center border border-dashed border-ink/20 rounded-2xl bg-editorial-beige/10">
          <Calendar className="w-6 h-6 text-ink/20 mx-auto mb-2" />
          <p className="text-xs font-bold text-ink uppercase tracking-widest">{t('noMatches', lang)}</p>
        </div>
      )}
    </div>
  );

  const localizedMonthNames = getLocalizedMonthNames(lang);

  return (
    <div className="bg-paper border border-ink/10 rounded-2xl p-3.5 sm:p-5 flex flex-col h-full shadow-xs" id="calendar-view">
      
      {/* Dynamic stopwatch log dialog overlay */}
      {showLogInput && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/15 backdrop-blur-xs font-sans">
          <div className="bg-paper border border-ink/15 p-5 rounded-2xl shadow-xl w-full max-w-sm space-y-4 animate-fade-in">
            <h4 className="font-serif font-black italic text-base text-ink">Save Timed Session</h4>
            <form onSubmit={handleSaveStopwatchLog} className="space-y-4 text-left">
              <div>
                <label className="text-[9px] font-bold uppercase tracking-widest text-ink/55 block mb-1">Session Title</label>
                <input
                  type="text"
                  value={logTitle}
                  onChange={(e) => setLogTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-paper border border-ink/10 rounded-xl text-xs text-ink focus:outline-hidden focus:ring-1 focus:ring-accent"
                  required
                />
              </div>

              <div>
                <label className="text-[9px] font-bold uppercase tracking-widest text-ink/55 block mb-1">Save Category</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['task', 'note'] as const).map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setLogType(type)}
                      className={`py-2 text-[9px] font-bold uppercase tracking-widest border rounded-xl outline-hidden transition-all ${
                        logType === type 
                          ? 'bg-accent text-paper border-transparent' 
                          : 'border-ink/15 text-ink/55'
                      }`}
                    >
                      {t(type, lang)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLogInput(false)}
                  className="flex-1 py-2 text-[9px] font-bold uppercase tracking-widest border border-ink/15 text-ink/65 rounded-full hover:bg-ink/5"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-accent text-paper text-[9px] font-bold uppercase tracking-widest rounded-full hover:bg-accent-hover shadow-xs"
                >
                  Log Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Calendar Header (Tighter gap padding on mobile) */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3.5 gap-2.5 sm:gap-4 border-b border-ink/5 pb-3">
        
        {/* Date Title indicator */}
        <div className="flex items-center gap-3 select-none">
          <div className="p-2 bg-accent/5 text-accent rounded-full border border-accent/20">
            <Calendar className="w-4 h-4 stroke-[1.5]" />
          </div>
          <div>
            <h2 className="text-base font-black italic text-ink font-serif tracking-tight leading-none">
              {localizedMonthNames[month]} {year}
            </h2>
            <p className="text-[8px] uppercase font-sans tracking-widest font-black text-ink/40 mt-1">
              {t('selectDay', lang)}
            </p>
          </div>
        </div>

        {/* Unified Clock, Stopwatch, and Sub-views Controller */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto font-sans justify-between sm:justify-end">
          
          {/* Interactive Clock / Stopwatch widget */}
          <div 
            onClick={() => setClockMode(prev => prev === 'realtime' ? 'stopwatch' : 'realtime')}
            className={`flex items-center gap-1.5 border border-ink/10 px-2.5 py-1.5 rounded-xl font-mono text-[9.5px] font-black tracking-wide cursor-pointer transition-all select-none shadow-inner ${
              clockMode === 'stopwatch' 
                ? 'bg-accent/5 text-accent border-accent/30 scale-105' 
                : 'bg-editorial-beige/15 text-accent border-ink/10 hover:border-accent/30'
            }`}
            title={clockMode === 'realtime' ? "Click to swap with Stopwatch" : "Click to swap with Real Time Clock"}
          >
            <Clock className={`w-3.5 h-3.5 stroke-[2.5] ${isStopwatchRunning ? 'animate-spin-slow' : ''}`} />
            <span>
              {clockMode === 'realtime' 
                ? liveTime 
                : formatStopwatch(stopwatchTime)
              }
            </span>
          </div>

          {/* Inline Stopwatch control pad */}
          {clockMode === 'stopwatch' && (
            <div className="flex items-center gap-0.5 bg-editorial-beige/40 p-0.5 border border-ink/5 rounded-xl shadow-inner shrink-0">
              {!isStopwatchRunning ? (
                <button
                  onClick={() => setIsStopwatchRunning(true)}
                  className="p-1 text-ink/65 hover:text-emerald-600 rounded"
                  title="Start Stopwatch"
                >
                  <Play className="w-3 h-3 fill-emerald-600/10" />
                </button>
              ) : (
                <button
                  onClick={() => setIsStopwatchRunning(false)}
                  className="p-1 text-ink/65 hover:text-amber-600 rounded"
                  title="Pause Stopwatch"
                >
                  <Pause className="w-3 h-3 fill-amber-600/10" />
                </button>
              )}
              
              <button
                onClick={() => {
                  setIsStopwatchRunning(false);
                  setStopwatchTime(0);
                }}
                className="p-1 text-ink/40 hover:text-ink rounded"
                title="Reset Stopwatch"
                disabled={stopwatchTime === 0}
                style={{ opacity: stopwatchTime === 0 ? 0.3 : 1 }}
              >
                <RotateCcw className="w-3 h-3" />
              </button>

              <button
                onClick={handleStopwatchLog}
                className="p-1 text-accent hover:text-accent-hover rounded"
                title="Log Stopwatch Elapsed Session to Calendar"
                disabled={stopwatchTime === 0}
                style={{ opacity: stopwatchTime === 0 ? 0.3 : 1 }}
              >
                <Save className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Sub-view buttons */}
          <div className="flex bg-editorial-beige/40 border border-ink/10 p-0.5 rounded-xl">
            {(['month', 'week', 'day', 'list'] as CalendarSubView[]).map((view) => {
              const active = subView === view;
              const viewLabels: Record<CalendarSubView, string> = {
                month: t('monthView', lang),
                week: t('weekView', lang),
                day: t('dayView', lang),
                list: t('listView', lang),
              };
              return (
                <button
                  key={view}
                  onClick={() => setSubView(view)}
                  className={`px-2 py-1 text-[8px] sm:text-[8.5px] font-bold uppercase tracking-widest rounded-lg transition-all outline-hidden ${
                    active ? 'bg-accent text-paper shadow-sm font-black' : 'text-ink/50 hover:text-ink'
                  }`}
                  id={`subview-toggle-${view}`}
                >
                  {viewLabels[view]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Weekday Names Header (Not shown in day/list view, text-8px on mobile) */}
      {subView !== 'day' && subView !== 'list' && (
        <div className="grid grid-cols-7 text-center mb-1.5 font-sans text-[8px] sm:text-[8.5px] font-bold uppercase tracking-widest opacity-40 text-ink select-none max-w-md mx-auto w-full">
          {shiftedWeekdays.map((day) => (
            <div key={day} className="py-0.5">
              {day}
            </div>
          ))}
        </div>
      )}

      {/* View switcher body */}
      <div className="flex-1 flex flex-col justify-center mt-1">
        {subView === 'month' && renderMonthView()}
        {subView === 'week' && renderWeekView()}
        {subView === 'day' && renderDayView()}
        {subView === 'list' && renderListView()}
      </div>

      {/* Bottom Controls */}
      <div className="mt-4 pt-3 border-t border-ink/10 flex flex-wrap gap-x-4 gap-y-2 justify-between items-center text-[8px] sm:text-[8.5px] font-sans font-bold uppercase tracking-widest text-ink/40">
        <div className="flex items-center gap-1 bg-editorial-beige/40 p-0.5 rounded-lg border border-ink/5 select-none font-sans">
          <button
            onClick={handlePrevMonth}
            className="p-1 hover:bg-paper rounded text-ink/60 hover:text-ink transition-all outline-hidden"
            id="btn-prev-month"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          
          <button
            onClick={handleGoToToday}
            className="px-1.5 py-0.5 text-[8px] hover:bg-paper rounded text-ink/80 hover:text-ink transition-all border border-transparent"
            id="btn-today"
          >
            {t('today', lang)}
          </button>

          <button
            onClick={handleNextMonth}
            className="p-1 hover:bg-paper rounded text-ink/60 hover:text-ink transition-all outline-hidden"
            id="btn-next-month"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1 select-none">
          <Sparkles className="w-3.5 h-3.5 text-accent animate-pulse" />
          <span>{t('clickToDocument', lang)}</span>
        </div>
      </div>
    </div>
  );
}
