
import React, { useState, useMemo } from 'react';
import { Subject, PaperProgress } from '../types';

interface HistoryProps {
  subjects: Subject[];
  progress: PaperProgress[];
  onDelete: (paperId: string) => void;
}

const History: React.FC<HistoryProps> = ({ subjects, progress, onDelete }) => {
  const [filters, setFilters] = useState({
    subject: 'All',
    paperType: 'All',
    variant: 'All',
    session: 'All',
    fromDate: '',
    toDate: ''
  });

  const handleReset = () => {
    setFilters({
      subject: 'All',
      paperType: 'All',
      variant: 'All',
      session: 'All',
      fromDate: '',
      toDate: ''
    });
  };

  const filteredHistory = useMemo(() => {
    return progress.filter(p => {
      const matchSubject = filters.subject === 'All' || p.subjectId === filters.subject;
      const matchType = filters.paperType === 'All' || p.component === filters.paperType;
      const matchVariant = filters.variant === 'All' || String(p.variant) === filters.variant;
      const matchSession = filters.session === 'All' || p.session === filters.session;
      
      let matchDate = true;
      if (p.dateCompleted) {
        if (filters.fromDate && p.dateCompleted < filters.fromDate) matchDate = false;
        if (filters.toDate && p.dateCompleted > filters.toDate) matchDate = false;
      }

      return matchSubject && matchType && matchVariant && matchSession && matchDate;
    }).sort((a, b) => new Date(b.dateCompleted || 0).getTime() - new Date(a.dateCompleted || 0).getTime());
  }, [progress, filters]);

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 flex flex-wrap items-end gap-4 transition-colors">
        <FilterSelect 
          label="SUBJECT" 
          value={filters.subject} 
          options={['All', ...subjects.map(s => ({ value: s.id, label: s.name }))]}
          onChange={(val: string) => setFilters(f => ({ ...f, subject: val }))}
          placeholder="Select Subject"
        />
        <FilterSelect 
          label="COMPONENT" 
          value={filters.paperType} 
          options={['All', 'P1', 'P2', 'P3', 'P4']}
          onChange={(val: string) => setFilters(f => ({ ...f, paperType: val }))}
          placeholder="All Components"
        />
        <FilterSelect 
          label="SESSION" 
          value={filters.session} 
          options={['All', 'May/June', 'Oct/Nov', 'Feb/March']}
          onChange={(val: string) => setFilters(f => ({ ...f, session: val }))}
          placeholder="No sessions"
        />
        <div className="flex-1 min-w-[200px]">
          <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">COMPLETION DATE</label>
          <div className="flex gap-2">
            <input type="date" value={filters.fromDate} onChange={(e) => setFilters(f => ({ ...f, fromDate: e.target.value }))} className="w-full bg-[#F1F5F9] dark:bg-slate-800 border-none rounded-xl px-4 py-3 text-sm font-bold text-slate-700 dark:text-slate-200 outline-none transition-colors" />
            <input type="date" value={filters.toDate} onChange={(e) => setFilters(f => ({ ...f, toDate: e.target.value }))} className="w-full bg-[#F1F5F9] dark:bg-slate-800 border-none rounded-xl px-4 py-3 text-sm font-bold text-slate-700 dark:text-slate-200 outline-none transition-colors" />
          </div>
        </div>
        <button onClick={handleReset} className="bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-black px-8 py-3.5 rounded-2xl hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors uppercase text-xs h-[48px]">Reset Filters</button>
      </div>

      {/* History Table */}
      <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              <th className="px-8 py-5">Paper Details</th>
              <th className="px-6 py-5">Log Date</th>
              <th className="px-6 py-5">Session/Var</th>
              <th className="px-6 py-5 text-center">Score</th>
              <th className="px-6 py-5">Mistakes</th>
              <th className="px-8 py-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
            {filteredHistory.length === 0 ? (
              <tr><td colSpan={6} className="px-8 py-20 text-center text-slate-400 dark:text-slate-500 font-medium italic">No past paper logs found matching these filters. Try adjusting your search!</td></tr>
            ) : (
              filteredHistory.map((entry) => {
                const subject = subjects.find(s => s.id === entry.subjectId);
                return (
                  <tr key={entry.paperId} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/30 transition-colors group">
                    <td className="px-8 py-5">
                      <p className="font-black text-slate-800 dark:text-slate-100 text-sm">{entry.component || 'Unknown Type'}</p>
                      <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">{subject?.name || 'Syllabus Removed'} {entry.year}</p>
                    </td>
                    <td className="px-6 py-5 text-xs font-bold text-slate-500 dark:text-slate-400">
                      {entry.dateCompleted ? new Date(entry.dateCompleted).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-xs font-black text-slate-800 dark:text-slate-200">{entry.session || '-'}</p>
                      <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">Variant {entry.variant || 'N/A'}</p>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <span className={`px-3 py-1 rounded-lg text-xs font-black uppercase ${
                        (entry.score || 0) >= 80 ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400' : 
                        (entry.score || 0) >= 60 ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400'
                      }`}>
                        {entry.score}%
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-1.5">
                        {entry.mistakes && entry.mistakes.length > 0 ? (
                          <>
                            <span className="w-5 h-5 bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400 rounded-md flex items-center justify-center text-[10px] font-bold">{entry.mistakes.length}</span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Logged</span>
                          </>
                        ) : (
                          <span className="text-[10px] text-slate-300 dark:text-slate-600">None</span>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <button 
                        onClick={() => onDelete(entry.paperId)} 
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-300 dark:text-slate-600 hover:bg-red-50 dark:hover:bg-red-900/40 hover:text-red-500 dark:hover:text-red-400 transition-all active:scale-90"
                      >
                        <i className="far fa-trash-alt"></i>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const FilterSelect = ({ label, value, options, onChange }: any) => (
  <div className="flex-1 min-w-[140px]">
    <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">{label}</label>
    <div className="relative">
      <select 
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-[#F1F5F9] dark:bg-slate-800 border-none text-slate-700 dark:text-slate-200 font-bold rounded-xl px-5 py-3.5 appearance-none focus:ring-4 focus:ring-blue-500/5 cursor-pointer outline-none text-xs transition-colors"
      >
        {options.map((opt: any) => {
          const val = typeof opt === 'string' ? opt : opt.value;
          const lab = typeof opt === 'string' ? opt : opt.label;
          return <option key={val} value={val}>{lab}</option>;
        })}
      </select>
      <i className="fas fa-chevron-down absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 dark:text-slate-500 text-[10px]"></i>
    </div>
  </div>
);

export default History;
