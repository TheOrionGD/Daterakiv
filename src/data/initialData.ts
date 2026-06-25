import { CalendarItem } from '../types';
import { formatDateString } from '../utils/dateUtils';

export function getInitialItems(): CalendarItem[] {
  const today = new Date();
  const formatOffset = (offsetDays: number) => {
    const d = new Date(today);
    d.setDate(today.getDate() + offsetDays);
    return formatDateString(d);
  };

  const todayStr = formatOffset(0);
  const tomorrowStr = formatOffset(1);
  const yesterdayStr = formatOffset(-1);
  const twoDaysAgoStr = formatOffset(-2);
  const nextWeekStr = formatOffset(5);

  return [
    {
      id: 'init-1',
      type: 'task',
      title: 'Review project milestones 🚀',
      description: 'Go over the final checklist for the launch and verify that all assets are fully prepared.',
      date: todayStr,
      completed: true,
      color: 'indigo',
      createdAt: Date.now() - 3600000 * 5,
    },
    {
      id: 'init-2',
      type: 'reminder',
      title: 'Weekly team sync call 📞',
      description: 'Discuss current progress, unblock key features, and coordinate deployment steps.',
      date: todayStr,
      time: '10:30',
      completed: false,
      color: 'rose',
      createdAt: Date.now() - 3600000 * 4,
    },
    {
      id: 'init-3',
      type: 'note',
      title: 'Aesthetic Interface Design Principles',
      description: 'Notes on typography: paired Space Grotesk for headings and Inter for UI, with rich slate-900 background accents. Ensure high legibility and rich negative space.',
      date: todayStr,
      color: 'emerald',
      createdAt: Date.now() - 3600000 * 3,
    },
    {
      id: 'init-4',
      type: 'task',
      title: 'Draft next week release notes 📝',
      description: 'Highlight the calendar features, tasks status indicators, and the search overlay.',
      date: tomorrowStr,
      completed: false,
      color: 'blue',
      createdAt: Date.now() - 3600000 * 2,
    },
    {
      id: 'init-5',
      type: 'reminder',
      title: 'Doctor appointment 🏥',
      description: 'Routine general health check-up. Bring insurance card and list of active vitamins.',
      date: tomorrowStr,
      time: '14:15',
      completed: false,
      color: 'amber',
      createdAt: Date.now() - 3600000,
    },
    {
      id: 'init-6',
      type: 'task',
      title: 'Submit monthly timesheet ⏰',
      description: 'Ensure hours are correctly allocated to product-design and dev buckets.',
      date: yesterdayStr,
      completed: true,
      color: 'emerald',
      createdAt: Date.now() - 86400000,
    },
    {
      id: 'init-7',
      type: 'note',
      title: 'Healthy Grocery Shopping List 🥑',
      description: 'Organic Hass avocadoes, cold brew concentrate, greek yogurt, organic baby spinach, fresh organic berries, almond butter, and chia seeds.',
      date: twoDaysAgoStr,
      color: 'amber',
      createdAt: Date.now() - 86400000 * 2,
    },
    {
      id: 'init-8',
      type: 'note',
      title: 'App Ideas: Smart Weather Journal',
      description: 'A journal that records your daily mood and automatically pairs it with local weather data using open API integrations. Could include beautiful micro-animations for rain, sun, and snow.',
      date: nextWeekStr,
      color: 'indigo',
      createdAt: Date.now() - 86400000 * 3,
    }
  ];
}
