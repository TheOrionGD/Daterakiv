import React from 'react';
import { CalendarItem } from '../types';
import { Notebook, CheckSquare, Bell, Award, Smile } from 'lucide-react';
import { motion } from 'motion/react';

interface StatsDashboardProps {
  items: CalendarItem[];
}

export default function StatsDashboard({ items }: StatsDashboardProps) {
  const notesCount = items.filter(item => item.type === 'note').length;
  const tasks = items.filter(item => item.type === 'task');
  const tasksCount = tasks.length;
  const completedTasksCount = tasks.filter(task => task.completed).length;
  const remindersCount = items.filter(item => item.type === 'reminder').length;
  const activeRemindersCount = items.filter(item => item.type === 'reminder' && !item.completed).length;

  const taskPercentage = tasksCount > 0 ? Math.round((completedTasksCount / tasksCount) * 100) : 0;

  // Friendly encouragement text
  let motivationMessage = "Create your first task or note!";
  if (tasksCount > 0) {
    if (taskPercentage === 100) {
      motivationMessage = "Outstanding! All tasks are completed today 🎉";
    } else if (taskPercentage >= 70) {
      motivationMessage = "Almost there! Keep pushing to clear your list 🚀";
    } else if (taskPercentage >= 40) {
      motivationMessage = "Nice progress! You are on a solid path.";
    } else {
      motivationMessage = "A productive day starts with single steps. Let's do it!";
    }
  } else if (notesCount > 0 || remindersCount > 0) {
    motivationMessage = "Ideas & reminders are locked in! Have a wonderful day.";
  }

  const cardVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } }
  };

  return (
    <div className="bg-editorial-beige/60 border border-ink/10 rounded-2xl p-6 mb-8" id="stats-dashboard">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div className="space-y-1.5">
          <p className="font-sans text-[10px] uppercase font-bold tracking-widest text-ink/50 flex items-center gap-1.5">
            <Smile className="w-3.5 h-3.5 text-ink/60" />
            Productivity Pulse
          </p>
          <p className="text-lg italic text-ink/90 leading-snug">
            "{motivationMessage}"
          </p>
        </div>
        
        {tasksCount > 0 && (
          <div className="text-right flex items-center gap-3 md:flex-col md:items-end w-full md:w-auto shrink-0 font-sans">
            <div className="flex justify-between md:justify-end text-[10px] uppercase tracking-widest text-ink/70 font-bold gap-2 w-full md:w-auto">
              <span>Task Progress:</span>
              <span className="text-ink">{completedTasksCount}/{tasksCount} ({taskPercentage}%)</span>
            </div>
            <div className="w-full md:w-32 bg-ink/10 h-1.5 rounded-full overflow-hidden mt-1">
              <motion.div 
                className="bg-ink h-full rounded-full" 
                initial={{ width: 0 }}
                animate={{ width: `${taskPercentage}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <motion.div 
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          className="bg-paper border border-ink/10 rounded-xl p-4 flex items-center gap-3.5 hover:bg-editorial-beige hover:border-ink/20 transition-all"
          id="stat-card-notes"
        >
          <div className="p-2 bg-ink/5 rounded-lg text-ink">
            <Notebook className="w-4 h-4" />
          </div>
          <div>
            <div className="text-2xl font-black text-ink leading-none font-serif">{notesCount}</div>
            <div className="text-[9px] uppercase tracking-widest text-ink/40 font-bold mt-1 font-sans">Notes</div>
          </div>
        </motion.div>

        <motion.div 
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.1 }}
          className="bg-paper border border-ink/10 rounded-xl p-4 flex items-center gap-3.5 hover:bg-editorial-beige hover:border-ink/20 transition-all"
          id="stat-card-tasks"
        >
          <div className="p-2 bg-ink/5 rounded-lg text-ink">
            <CheckSquare className="w-4 h-4" />
          </div>
          <div>
            <div className="text-2xl font-black text-ink leading-none font-serif">{tasksCount}</div>
            <div className="text-[9px] uppercase tracking-widest text-ink/40 font-bold mt-1 font-sans">Tasks</div>
          </div>
        </motion.div>

        <motion.div 
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.2 }}
          className="bg-paper border border-ink/10 rounded-xl p-4 flex items-center gap-3.5 hover:bg-editorial-beige hover:border-ink/20 transition-all"
          id="stat-card-reminders"
        >
          <div className="p-2 bg-ink/5 rounded-lg text-ink">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <div className="text-2xl font-black text-ink leading-none font-serif">{activeRemindersCount}</div>
            <div className="text-[9px] uppercase tracking-widest text-ink/40 font-bold mt-1 font-sans">Active Alerts</div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
