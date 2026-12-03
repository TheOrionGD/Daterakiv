import React, { useState, useEffect, useRef } from 'react';
import { useProfile } from '../context/ProfileContext';
import { t } from '../utils/i18n';
import { Timer, Play, Pause, RotateCcw, PenTool, Check } from 'lucide-react';
import { motion } from 'motion/react';

export default function FocusView() {
  const { activeProfile, addItem } = useProfile();
  const lang = activeProfile?.settings?.language || 'en';

  const [preset, setPreset] = useState<number>(25); // Minutes
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [scratchpad, setScratchpad] = useState<string>('');
  const [isLogged, setIsLogged] = useState<boolean>(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setSecondsLeft(preset * 60);
    setIsActive(false);
    setIsLogged(false);
  }, [preset]);

  useEffect(() => {
    if (isActive && secondsLeft > 0) {
      timerRef.current = setInterval(() => {
        setSecondsLeft(prev => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0) {
      setIsActive(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, secondsLeft]);

  const toggleTimer = () => {
    setIsActive(!isActive);
    setIsLogged(false);
  };

  const resetTimer = () => {
    setIsActive(false);
    setSecondsLeft(preset * 60);
    setIsLogged(false);
  };

  const handleLogSession = () => {
    if (isLogged) return;
    
    // Get formatted date string for today
    const dateToday = new Date().toISOString().split('T')[0];
    const durationMin = Math.round((preset * 60 - secondsLeft) / 60) || preset;

    addItem({
      type: 'note',
      title: `Focus Session: ${durationMin}m`,
      description: scratchpad.trim() 
        ? `Completed a focus block of ${durationMin} minutes. Scratchpad details:\n\n${scratchpad}`
        : `Completed a focus block of ${durationMin} minutes.`,
      dateStr: dateToday,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      completed: false,
      tag: 'indigo'
    });

    setIsLogged(true);
    setScratchpad('');
  };

  // Format MM:SS
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Percentage complete
  const percentage = ((preset * 60 - secondsLeft) / (preset * 60)) * 100;

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-4 animate-fade-in" id="focus-view">
      {/* Header section */}
      <div className="space-y-1 border-b border-ink/5 pb-4">
        <div className="inline-flex items-center gap-1.5 bg-ink/5 border border-ink/10 text-ink/75 text-[9px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-full select-none">
          <Timer className="w-3.5 h-3.5" />
          <span>{t('focus', lang)}</span>
        </div>
        <h2 className="text-2xl font-black font-serif italic text-ink uppercase tracking-tight">
          Distraction-Free {t('focus', lang)}
        </h2>
        <p className="text-[11px] text-ink/50 font-sans">
          Block out interruptions with a Pomodoro clock and save focus notes directly into your active schedules.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 font-sans">
        {/* Left Timer panel */}
        <div className="md:col-span-5 bg-paper border border-ink/10 rounded-3xl p-6 flex flex-col justify-center items-center text-center space-y-6 shadow-xs relative overflow-hidden">
          {/* Preset Buttons */}
          <div className="flex gap-1.5 bg-editorial-beige/40 p-1 border border-ink/5 rounded-full select-none text-[10px] font-bold uppercase tracking-wider">
            {[15, 25, 50].map((min) => (
              <button
                key={min}
                onClick={() => setPreset(min)}
                className={`px-3 py-1.5 rounded-full transition-all outline-hidden cursor-pointer ${
                  preset === min ? 'bg-accent text-paper' : 'text-ink/60 hover:text-ink'
                }`}
              >
                {min}m
              </button>
            ))}
          </div>

          {/* Glowing Circular Timer representation */}
          <div className="relative w-44 h-44 flex items-center justify-center select-none">
            {/* Visual background circle */}
            <div className="absolute inset-0 rounded-full border-[6px] border-ink/5" />
            
            {/* Ticking progress arc or visual pulse */}
            <div 
              className={`absolute inset-0 rounded-full border-[6px] border-accent/25 transition-all duration-1000 ${
                isActive ? 'animate-pulse' : ''
              }`}
              style={{
                clipPath: `polygon(50% 50%, -50% -50%, ${percentage}% -50%, 150% 150%)`
              }}
            />

            <div className="space-y-1 z-10">
              <span className="text-4xl font-mono font-black text-ink tracking-tight select-all">
                {formatTime(secondsLeft)}
              </span>
              <span className="block text-[8px] uppercase tracking-widest font-black text-ink/35">
                {isActive ? 'focusing' : secondsLeft === 0 ? 'completed' : 'ready'}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex gap-2 w-full justify-center">
            <button
              onClick={toggleTimer}
              className={`flex items-center gap-1.5 px-6 py-2.5 rounded-full text-[10px] uppercase font-bold tracking-widest transition-all outline-hidden cursor-pointer ${
                isActive 
                  ? 'bg-ink/5 hover:bg-ink/10 text-ink' 
                  : 'bg-accent hover:bg-accent-hover text-paper'
              }`}
            >
              {isActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isActive ? 'Pause' : 'Start'}</span>
            </button>

            <button
              onClick={resetTimer}
              className="p-2.5 bg-ink/5 hover:bg-ink/10 text-ink rounded-full transition-all outline-hidden cursor-pointer"
              title="Reset Timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Notepad/Scratchpad panel */}
        <div className="md:col-span-7 bg-paper border border-ink/10 rounded-3xl p-6 flex flex-col justify-between gap-4 shadow-xs">
          <div className="space-y-2 flex-1 flex flex-col">
            <div className="flex items-center gap-1.5 text-ink/50 text-[10px] uppercase font-bold tracking-widest select-none">
              <PenTool className="w-3.5 h-3.5" />
              <span>Session Scratchpad</span>
            </div>
            <textarea
              value={scratchpad}
              onChange={(e) => setScratchpad(e.target.value)}
              placeholder="Write down any notes, quick drafts, thoughts or lists during this focus block..."
              className="w-full flex-1 min-h-[140px] p-4 bg-editorial-beige/10 border border-ink/10 rounded-2xl text-xs text-ink placeholder-ink/40 focus:outline-hidden focus:ring-1 focus:ring-accent focus:border-accent transition-all resize-none font-sans"
            />
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-t border-ink/5 pt-4">
            <span className="text-[10px] text-ink/40 font-light font-sans">
              * Logging writes a new Note directly to today's agenda.
            </span>
            <button
              onClick={handleLogSession}
              disabled={isLogged}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-full font-sans text-[10px] uppercase font-bold tracking-widest transition-all outline-hidden cursor-pointer w-full sm:w-auto justify-center ${
                isLogged
                  ? 'bg-emerald-500 text-white cursor-default'
                  : 'bg-ink/80 hover:bg-ink text-paper'
              }`}
            >
              {isLogged ? <Check className="w-3.5 h-3.5" /> : <Timer className="w-3.5 h-3.5" />}
              <span>{isLogged ? 'Session Logged' : 'Log Session'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
