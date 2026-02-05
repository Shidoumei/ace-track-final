
import React from 'react';
import { PaperProgress, Subject, MistakeCategory } from '../types';

interface MistakesLogProps {
  subjects: Subject[];
  progress: PaperProgress[];
}

const MistakesLog: React.FC<MistakesLogProps> = ({ subjects, progress }) => {
  const allEntries = progress.flatMap(p => {
    const subject = subjects.find(s => s.id === p.subjectId);
    return (p.mistakes || []).map(m => ({
      ...m,
      subjectName: subject?.name || 'Unknown',
      paperId: p.paperId,
      date: p.dateCompleted
    }));
  }).sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());

  const categoryCounts = allEntries.reduce((acc: Record<string, number>, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + 1;
    return acc;
  }, {});

  const categoryColors: Record<MistakeCategory, string> = {
    'Silly Error': 'bg-amber-100 text-amber-700',
    'Conceptual Gap': 'bg-red-100 text-red-700',
    'Time Management': 'bg-blue-100 text-blue-700',
    'Misread Question': 'bg-purple-100 text-purple-700',
    'Other': 'bg-slate-100 text-slate-700'
  };

  if (allEntries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 text-2xl mb-4">
          <i className="fas fa-search"></i>
        </div>
        <h3 className="text-lg font-bold text-slate-700">No mistakes logged yet</h3>
        <p className="text-slate-500 text-sm max-w-xs text-center">Mark papers as completed and log mistakes to see your improvement patterns here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.entries(categoryCounts).map(([cat, count]) => (
          <div key={cat} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${categoryColors[cat as MistakeCategory]}`}>
              {cat}
            </span>
            <p className="text-2xl font-black mt-2">{count}</p>
            <p className="text-xs text-slate-400">Total Occurrences</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="text-xl font-bold">Mistake Archive</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {allEntries.map((m) => (
            <div key={m.id} className="p-6 hover:bg-slate-50 transition-colors">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${categoryColors[m.category]}`}>
                      {m.category}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      {m.date ? new Date(m.date).toLocaleDateString() : 'Recent'}
                    </span>
                  </div>
                  <p className="text-slate-800 font-medium">{m.description}</p>
                  <div className="flex items-center gap-2 text-[10px] font-bold text-indigo-600 uppercase">
                    <i className="fas fa-book"></i>
                    {m.subjectName} • {m.paperId.split('-').slice(1).join(' ')}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MistakesLog;
