
import React, { useState, useMemo } from 'react';
import { Subject, PaperProgress, PaperStatus, Grade, TopicalProgress } from '../types';
import { calculateGrade, getGradeColor } from '../utils/grades';

interface PerformanceProps {
  subjects: Subject[];
  progress: PaperProgress[];
  topicalProgress: TopicalProgress[];
}

const Performance: React.FC<PerformanceProps> = ({ subjects, progress, topicalProgress }) => {
  const [view, setView] = useState<'selection' | 'yearly' | 'topical'>('selection');
  const [filters, setFilters] = useState({
    subject: 'All',
    paperType: 'All',
    session: 'All'
  });

  const handleReset = () => {
    setFilters({ subject: 'All', paperType: 'All', session: 'All' });
  };

  const filteredYearly = useMemo(() => {
    return progress.filter(p => {
      if (filters.subject !== 'All' && p.subjectId !== filters.subject) return false;
      if (filters.paperType !== 'All' && p.component !== filters.paperType) return false;
      if (filters.session !== 'All' && p.session !== filters.session) return false;

      return p.status === PaperStatus.COMPLETED;
    }).sort((a, b) => new Date(b.dateCompleted || 0).getTime() - new Date(a.dateCompleted || 0).getTime());
  }, [progress, filters]);

  const componentStats = useMemo(() => {
    const stats: Record<string, {
      scores: number[],
      times: number[],
      best: number,
      lowest: number
    }> = {};

    filteredYearly.forEach(p => {
      const pType = p.component || 'Unknown';
      
      if (!stats[pType]) {
        stats[pType] = { scores: [], times: [], best: 0, lowest: 100 };
      }

      if (p.score !== undefined) {
        stats[pType].scores.push(p.score);
        stats[pType].best = Math.max(stats[pType].best, p.score);
        stats[pType].lowest = Math.min(stats[pType].lowest, p.score);
      }

      if (p.timeTaken !== undefined) {
        stats[pType].times.push(p.timeTaken);
      }
    });

    return stats;
  }, [filteredYearly]);

  const filteredTopical = useMemo(() => {
    if (filters.subject === 'All') return topicalProgress;
    return topicalProgress.filter(p => p.subjectId === filters.subject);
  }, [topicalProgress, filters.subject]);

  if (view === 'selection') {
    return (
      <div className="py-10 animate-in fade-in zoom-in-95 duration-500">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100">Select Analysis Mode</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">How would you like to evaluate your progress today?</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <button 
            onClick={() => setView('yearly')}
            className="group relative bg-white dark:bg-slate-900 p-10 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none hover:shadow-blue-500/10 hover:border-blue-200 dark:hover:border-blue-700 transition-all text-left overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 dark:bg-blue-900/10 rounded-bl-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
            <div className="w-16 h-16 bg-blue-600 rounded-3xl flex items-center justify-center text-white text-2xl mb-8 shadow-lg shadow-blue-200 dark:shadow-none relative z-10">
              <i className="fas fa-calendar-alt"></i>
            </div>
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-3 relative z-10">Yearly Analysis</h3>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed mb-6 relative z-10">Track performance across exam sessions, paper variants, and components. Identify trends in your grades over the years.</p>
            <span className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 font-black text-sm uppercase tracking-widest group-hover:gap-4 transition-all">
              Explore History <i className="fas fa-arrow-right"></i>
            </span>
          </button>

          <button 
            onClick={() => setView('topical')}
            className="group relative bg-white dark:bg-slate-900 p-10 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none hover:shadow-indigo-500/10 hover:border-indigo-200 dark:hover:border-indigo-700 transition-all text-left overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 dark:bg-indigo-900/10 rounded-bl-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
            <div className="w-16 h-16 bg-indigo-600 rounded-3xl flex items-center justify-center text-white text-2xl mb-8 shadow-lg shadow-indigo-200 dark:shadow-none relative z-10">
              <i className="fas fa-layer-group"></i>
            </div>
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-3 relative z-10">Topical Analysis</h3>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed mb-6 relative z-10">Drill down into specific chapters and syllabus topics. See exactly which areas are causing conceptual gaps.</p>
            <span className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-black text-sm uppercase tracking-widest group-hover:gap-4 transition-all">
              Check Topics <i className="fas fa-arrow-right"></i>
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex justify-between items-center">
        <button 
          onClick={() => { setView('selection'); handleReset(); }}
          className="flex items-center gap-2 text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-black text-xs uppercase tracking-widest transition-colors"
        >
          <i className="fas fa-arrow-left"></i> Back to Selection
        </button>
        <h3 className="text-xl font-black text-slate-800 dark:text-slate-100">
          {view === 'yearly' ? 'Yearly Performance Ledger' : 'Topical Mastery Overview'}
        </h3>
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800 flex flex-wrap items-end gap-6 transition-colors">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Subject Selection</label>
          <select 
            value={filters.subject} 
            onChange={(e) => setFilters(f => ({ ...f, subject: e.target.value }))}
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 font-bold text-slate-700 dark:text-slate-200 outline-none transition-colors"
          >
            <option value="All">All Subjects</option>
            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        
        {view === 'yearly' && (
          <>
            <div className="flex-1 min-w-[150px]">
              <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Component</label>
              <select 
                value={filters.paperType} 
                onChange={(e) => setFilters(f => ({ ...f, paperType: e.target.value }))}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 font-bold text-slate-700 dark:text-slate-200 outline-none transition-colors"
              >
                <option value="All">All Components</option>
                {['P1', 'P2', 'P3', 'P4'].map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="flex-1 min-w-[150px]">
              <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Session</label>
              <select 
                value={filters.session} 
                onChange={(e) => setFilters(f => ({ ...f, session: e.target.value }))}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3.5 font-bold text-slate-700 dark:text-slate-200 outline-none transition-colors"
              >
                <option value="All">All Sessions</option>
                {['May/June', 'Oct/Nov', 'Feb/March'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </>
        )}
        
        <button onClick={handleReset} className="px-6 py-4 text-xs font-black uppercase text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-2xl transition-all">
          Clear Filters
        </button>
      </div>

      {/* Component Performance Summary Grid */}
      {view === 'yearly' && Object.keys(componentStats).length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {Object.entries(componentStats).map(([comp, data]: [string, { scores: number[], times: number[], best: number, lowest: number }]) => {
            const avgScore = data.scores.length > 0 ? Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length) : 0;
            const avgTimeSeconds = data.times.length > 0 ? Math.round(data.times.reduce((a, b) => a + b, 0) / data.times.length) : 0;
            const avgTimeFormatted = `${Math.floor(avgTimeSeconds / 60)}:${String(avgTimeSeconds % 60).padStart(2, '0')}`;
            const colorClass = comp.includes('4') ? 'blue' : comp.includes('2') ? 'amber' : comp.includes('1') ? 'indigo' : 'slate';
            
            return (
              <ComponentSummaryCard 
                key={comp}
                name={comp.replace('P', 'Paper ')}
                avgScore={avgScore}
                avgTime={avgTimeFormatted}
                best={data.best}
                lowest={data.lowest === 100 && data.scores.length === 0 ? 0 : data.lowest}
                color={colorClass}
              />
            );
          })}
        </div>
      )}

      {/* Results Table */}
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              <th className="px-8 py-5">{view === 'yearly' ? 'Paper Detail' : 'Topic Detail'}</th>
              <th className="px-6 py-5 text-center">Score</th>
              <th className="px-6 py-5 text-center">{view === 'yearly' ? 'Grade' : 'Efficiency'}</th>
              <th className="px-8 py-5">Identified Weaknesses (Mistakes)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
            {view === 'yearly' ? (
              filteredYearly.length === 0 ? (
                <tr><td colSpan={4} className="p-20 text-center text-slate-400 dark:text-slate-500 font-medium italic">No past papers found matching your criteria.</td></tr>
              ) : (
                filteredYearly.map(p => {
                  const subject = subjects.find(s => s.id === p.subjectId);
                  const grade = p.score !== undefined ? calculateGrade(p.score) : 'U';
                  
                  return (
                    <tr key={p.paperId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-8 py-6">
                        <p className="font-black text-slate-800 dark:text-slate-100">{subject?.name}</p>
                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-tighter">
                          {p.year} {p.session} • {p.component} v{p.variant}
                        </p>
                      </td>
                      <td className="px-6 py-6 text-center">
                        <span className="text-xl font-black text-slate-700 dark:text-slate-200">{p.score}%</span>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold mt-1 uppercase">{p.userMark}/{p.totalMarks}</p>
                      </td>
                      <td className="px-6 py-6 text-center">
                        <span className={`px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-widest ${getGradeColor(grade)}`}>
                          {grade}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        {p.mistakes && p.mistakes.length > 0 ? (
                          <div className="space-y-2">
                            {p.mistakes.map(m => (
                              <div key={m.id} className="flex items-start gap-2 group">
                                <span className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${
                                  m.category === 'Conceptual Gap' ? 'bg-red-500' : 'bg-amber-500'
                                }`}></span>
                                <div>
                                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{m.description}</p>
                                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest">{m.category}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-300 dark:text-slate-600 font-medium">No mistakes logged. Perfect run!</span>
                        )}
                      </td>
                    </tr>
                  )
                })
              )
            ) : (
              filteredTopical.length === 0 ? (
                <tr><td colSpan={4} className="p-20 text-center text-slate-400 dark:text-slate-500 font-medium italic">No topical revision entries logged.</td></tr>
              ) : (
                filteredTopical.map(p => {
                  const subject = subjects.find(s => s.id === p.subjectId);
                  const efficiency = p.score && p.score > 80 ? 'Mastered' : p.score && p.score > 60 ? 'Developing' : 'Needs Review';
                  
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-8 py-6">
                        <p className="font-black text-slate-800 dark:text-slate-100">{p.topicName}</p>
                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-tighter">
                          {subject?.name} • {p.chapter}
                        </p>
                      </td>
                      <td className="px-6 py-6 text-center">
                        <span className="text-xl font-black text-slate-700 dark:text-slate-200">{p.score}%</span>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold mt-1 uppercase">{p.userMark}/{p.totalMarks}</p>
                      </td>
                      <td className="px-6 py-6 text-center">
                        <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                          efficiency === 'Mastered' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400' :
                          efficiency === 'Developing' ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                        }`}>
                          {efficiency}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        {p.mistakes && p.mistakes.length > 0 ? (
                          <div className="space-y-2">
                            {p.mistakes.map(m => (
                              <div key={m.id} className="flex items-start gap-2">
                                <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 bg-indigo-400"></span>
                                <div>
                                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{m.description}</p>
                                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest">Topical Issue</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-300 dark:text-slate-600 font-medium">No topical issues noted.</span>
                        )}
                      </td>
                    </tr>
                  )
                })
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const ComponentSummaryCard = ({ name, avgScore, avgTime, best, lowest, color }: any) => {
  const accentColors: Record<string, string> = {
    blue: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/10',
    amber: 'text-amber-500 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/10',
    indigo: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/10',
    slate: 'text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800'
  };

  const ringColors: Record<string, string> = {
    blue: 'stroke-blue-600 dark:stroke-blue-400',
    amber: 'stroke-amber-500 dark:stroke-amber-400',
    indigo: 'stroke-indigo-600 dark:stroke-indigo-400',
    slate: 'stroke-slate-400 dark:stroke-slate-600'
  };

  const percentage = Math.min(100, Math.max(0, avgScore));
  const circumference = 175.9;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden group transition-colors">
      <div className={`absolute top-0 right-0 w-24 h-24 ${accentColors[color].split(' ')[1]} rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110 opacity-50`}></div>
      
      <div className="flex justify-between items-start mb-10 relative z-10">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-2xl ${accentColors[color]} flex items-center justify-center text-xl transition-colors`}>
            <i className={`far ${name.includes('Paper') ? 'fa-file-lines' : 'fa-chart-pie'}`}></i>
          </div>
          <div>
            <h4 className="text-xl font-black text-slate-800 dark:text-slate-100">{name}</h4>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Performance Stats</p>
          </div>
        </div>
        
        <div className="relative w-16 h-16">
          <svg className="w-full h-full -rotate-90">
            <circle cx="32" cy="32" r="28" fill="transparent" stroke="currentColor" strokeWidth="4" className="text-slate-100 dark:text-slate-800" />
            <circle cx="32" cy="32" r="28" fill="transparent" 
              className={`transition-all duration-1000 ${ringColors[color]}`}
              strokeWidth="4" 
              strokeDasharray={circumference} 
              strokeDashoffset={offset}
              strokeLinecap="round" 
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-black text-slate-800 dark:text-slate-200">{avgScore}%</span>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-end mb-8 relative z-10">
        <div>
          <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Avg Score</p>
          <p className="text-4xl font-black text-[#1E293B] dark:text-slate-100">{avgScore}%</p>
          <button className="flex items-center gap-1.5 mt-3 px-3 py-1.5 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-full text-[9px] font-black uppercase tracking-widest hover:bg-amber-100 transition-colors">
            <i className="fas fa-sliders text-[8px]"></i> Set a target <i className="fas fa-chevron-right text-[7px]"></i>
          </button>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 flex items-center justify-end gap-1.5">
            <i className="far fa-clock"></i> Avg Time
          </p>
          <p className="text-2xl font-black text-[#1E293B] dark:text-slate-100">{avgTime}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 pt-6 border-t border-slate-50 dark:border-slate-800 relative z-10">
        <div className="space-y-1">
          <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
            <i className="fas fa-trophy text-amber-400"></i> Best
          </p>
          <p className="text-lg font-black text-slate-800 dark:text-slate-200">{best}%</p>
        </div>
        <div className="space-y-1 text-right">
          <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center justify-end gap-1.5">
            <i className="fas fa-exclamation-triangle text-red-400"></i> Lowest
          </p>
          <p className="text-lg font-black text-slate-800 dark:text-slate-200">{lowest}%</p>
        </div>
      </div>
    </div>
  );
};

export default Performance;
