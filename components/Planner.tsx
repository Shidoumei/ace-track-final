
import React, { useState, useMemo } from 'react';
import { Subject } from '../types';
import { DailyTaskMap } from '../App';

interface PlannerProps {
  subjects: Subject[];
  dailyTasks: DailyTaskMap;
  onToggleTask: (date: string, subjectId: string) => void;
}

const Planner: React.FC<PlannerProps> = ({ subjects, dailyTasks, onToggleTask }) => {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const tasksForDay = dailyTasks[selectedDate] || {};
  const completedCount = Object.values(tasksForDay).filter(v => v).length;
  const totalCount = subjects.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Calculate the current streak dynamically
  const streak = useMemo(() => {
    if (subjects.length === 0) return 0;

    const isFinished = (dateStr: string) => {
      const dayTasks = dailyTasks[dateStr] || {};
      return subjects.every(s => dayTasks[s.id]);
    };

    const todayStr = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    // If neither today nor yesterday is finished, streak is 0
    if (!isFinished(todayStr) && !isFinished(yesterdayStr)) {
      return 0;
    }

    let count = 0;
    let checkDate = new Date();
    
    // If today is not finished but yesterday was, the streak is alive and starts counting from yesterday
    if (!isFinished(todayStr)) {
      checkDate.setDate(checkDate.getDate() - 1);
    }

    // Traverse backwards and count finished days
    while (isFinished(checkDate.toISOString().split('T')[0])) {
      count++;
      checkDate.setDate(checkDate.getDate() - 1);
      // Safety break for extremely long periods
      if (count > 3650) break; 
    }

    return count;
  }, [dailyTasks, subjects]);

  // Simple relative date formatter
  const formatDateLabel = (dateStr: string) => {
    const today = new Date().toISOString().split('T')[0];
    if (dateStr === today) return 'Today';
    return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  };

  // Generate last 7 days for the mini-calendar
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  }).reverse();

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-4xl mx-auto pb-20">
      <div className="text-center space-y-3">
        <h1 className="text-4xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Your Daily Mission</h1>
        <p className="text-slate-500 dark:text-slate-400 font-medium">Complete 1 past paper daily for each subject to reach your peak potential.</p>
      </div>

      {/* Daily Progress Ring */}
      <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-10 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 dark:bg-blue-900/10 rounded-bl-full -mr-10 -mt-10 opacity-50"></div>
        
        <div className="relative w-40 h-40">
          <svg className="w-full h-full -rotate-90">
            <circle cx="80" cy="80" r="70" fill="transparent" stroke="currentColor" strokeWidth="12" className="text-slate-100 dark:text-slate-800" />
            <circle 
              cx="80" cy="80" r="70" fill="transparent" 
              className="text-blue-600 dark:text-blue-400 transition-all duration-1000 ease-out" 
              strokeWidth="12" 
              strokeDasharray={439.8} 
              strokeDashoffset={439.8 - (progressPercent / 100) * 439.8}
              strokeLinecap="round" 
              stroke="currentColor"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-black text-slate-800 dark:text-slate-100">{progressPercent}%</span>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Completed</span>
          </div>
        </div>
        
        <div className="text-center">
          <p className="text-xl font-black text-slate-800 dark:text-slate-100">{completedCount} of {totalCount} Subjects Finished</p>
          <p className="text-sm text-slate-400 font-medium mt-1">Keep going, you're doing great!</p>
        </div>
      </div>

      {/* Mini Calendar / Date Picker */}
      <div className="flex justify-center gap-3 overflow-x-auto pb-2">
        {last7Days.map(date => {
          const isActive = selectedDate === date;
          const day = new Date(date).getDate();
          const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'short' });
          const isDayFinished = subjects.length > 0 && subjects.every(s => dailyTasks[date]?.[s.id]);

          return (
            <button 
              key={date}
              onClick={() => setSelectedDate(date)}
              className={`flex flex-col items-center gap-1 px-5 py-4 rounded-3xl transition-all border ${
                isActive 
                  ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-200 dark:shadow-none font-black scale-105' 
                  : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-400 hover:border-blue-200 dark:hover:border-blue-800'
              }`}
            >
              <span className="text-[10px] uppercase tracking-widest font-bold opacity-70">{dayName}</span>
              <span className="text-lg">{day}</span>
              {isDayFinished && <i className={`fas fa-check-circle text-[10px] ${isActive ? 'text-white' : 'text-emerald-500'} mt-1`}></i>}
            </button>
          );
        })}
      </div>

      {/* Checklist */}
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="px-8 py-6 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center">
          <h3 className="font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest text-xs">Today's Subjects</h3>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{formatDateLabel(selectedDate)}</span>
        </div>
        
        <div className="divide-y divide-slate-50 dark:divide-slate-800">
          {subjects.length === 0 ? (
            <div className="p-20 text-center space-y-4">
              <i className="fas fa-book-open text-3xl text-slate-200"></i>
              <p className="text-slate-400 font-medium italic">No subjects added yet. Go to Manage Subjects to start.</p>
            </div>
          ) : (
            subjects.map(subject => {
              const isDone = tasksForDay[subject.id] || false;
              return (
                <button 
                  key={subject.id}
                  onClick={() => onToggleTask(selectedDate, subject.id)}
                  className="w-full px-8 py-6 flex items-center justify-between group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left"
                >
                  <div className="flex items-center gap-5">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                      isDone 
                        ? 'bg-emerald-500 text-white' 
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-300 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 group-hover:text-blue-500'
                    }`}>
                      <i className={`fas ${isDone ? 'fa-check' : 'fa-graduation-cap'}`}></i>
                    </div>
                    <div>
                      <p className={`font-black text-sm transition-all ${isDone ? 'text-slate-400 line-through' : 'text-slate-800 dark:text-slate-100'}`}>
                        {subject.name}
                      </p>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                        {subject.code} • {isDone ? 'Task Finished' : '1 Paper Pending'}
                      </p>
                    </div>
                  </div>
                  <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                    isDone 
                      ? 'bg-emerald-500 border-emerald-500 text-white' 
                      : 'border-slate-100 dark:border-slate-800 group-hover:border-blue-400'
                  }`}>
                    {isDone && <i className="fas fa-check text-xs"></i>}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
      
      {/* Footer Motivation with Dynamic Streak */}
      <div className="bg-blue-600 rounded-[2.5rem] p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-blue-200 dark:shadow-none">
        <div className="text-center md:text-left">
          <h4 className="text-lg font-black mb-1">Consistency is Key 🗝️</h4>
          <p className="text-blue-100 text-sm opacity-90">Checking your tasks here keeps you accountable. Every paper counts!</p>
        </div>
        <div className="bg-white/10 px-6 py-3 rounded-2xl backdrop-blur-sm border border-white/20 min-w-[140px] text-center">
          <p className="text-[10px] font-black uppercase tracking-widest opacity-70">Current Streak</p>
          <p className="text-2xl font-black">{streak} Day{streak !== 1 ? 's' : ''} 🔥</p>
        </div>
      </div>
    </div>
  );
};

export default Planner;
