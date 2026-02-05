
import React, { useState, useEffect } from 'react';
import { Subject, TopicalProgress, Mistake, MistakeCategory } from '../types';
import MistakeModal from './MistakeModal';

const FormGroup = ({ label, children }: { label: string, children?: React.ReactNode }) => (
  <div className="space-y-2">
    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">{label}</label>
    {children}
  </div>
);

interface LogTopicalFormProps {
  subjects: Subject[];
  onLog: (progress: TopicalProgress) => void;
}

const LogTopicalForm: React.FC<LogTopicalFormProps> = ({ subjects, onLog }) => {
  const [formData, setFormData] = useState({
    subjectId: '',
    topicName: '',
    chapter: '',
    dateCompleted: new Date().toISOString().split('T')[0],
    mins: '',
    secs: '',
    userMark: '',
    totalMarks: '',
    mistakes: [] as Mistake[]
  });

  const [isMistakeModalOpen, setIsMistakeModalOpen] = useState(false);
  const [percentage, setPercentage] = useState<number | null>(null);

  useEffect(() => {
    const mark = parseFloat(formData.userMark);
    const total = parseFloat(formData.totalMarks);
    if (!isNaN(mark) && !isNaN(total) && total > 0) {
      setPercentage(Math.round((mark / total) * 100));
    } else {
      setPercentage(null);
    }
  }, [formData.userMark, formData.totalMarks]);

  const handleClear = () => {
    setFormData({
      subjectId: '',
      topicName: '',
      chapter: '',
      dateCompleted: new Date().toISOString().split('T')[0],
      mins: '',
      secs: '',
      userMark: '',
      totalMarks: '',
      mistakes: []
    });
  };

  const handleLog = () => {
    if (!formData.subjectId || !formData.topicName) {
      return alert("Please select a subject and enter a topic name.");
    }

    const timeInSeconds = (parseInt(formData.mins || '0') * 60) + parseInt(formData.secs || '0');

    onLog({
      id: Math.random().toString(36).substring(7),
      subjectId: formData.subjectId,
      topicName: formData.topicName,
      chapter: formData.chapter,
      userMark: parseFloat(formData.userMark),
      totalMarks: parseFloat(formData.totalMarks),
      score: percentage || 0,
      timeTaken: timeInSeconds,
      dateCompleted: formData.dateCompleted,
      mistakes: formData.mistakes
    });

    handleClear();
    alert("Topical revision logged successfully!");
  };

  const handleAddMistake = (mistakeData: Omit<Mistake, 'id'>) => {
    const newMistake: Mistake = {
      ...mistakeData,
      id: Math.random().toString(36).substring(7)
    };
    setFormData(prev => ({ ...prev, mistakes: [...prev.mistakes, newMistake] }));
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 max-w-6xl mx-auto">
      <div className="flex-1 space-y-8">
        {/* Topical Details Card */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-blue-50 w-10 h-10 rounded-xl flex items-center justify-center text-blue-600">
              <i className="fas fa-layer-group"></i>
            </div>
            <h3 className="text-xl font-black text-[#1E293B]">Topical Details</h3>
          </div>

          <div className="space-y-6">
            <FormGroup label="Subject">
              <select 
                value={formData.subjectId}
                onChange={(e) => setFormData({...formData, subjectId: e.target.value})}
                className="w-full bg-[#F1F5F9] border-none rounded-2xl px-5 py-4 text-slate-700 font-bold outline-none appearance-none"
              >
                <option value="">Select subject</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </FormGroup>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormGroup label="Topic Name">
                <input 
                  type="text" 
                  placeholder="e.g. Differentiation"
                  value={formData.topicName}
                  onChange={(e) => setFormData({...formData, topicName: e.target.value})}
                  className="w-full bg-[#F1F5F9] border-none rounded-2xl px-5 py-4 text-slate-700 font-bold outline-none"
                />
              </FormGroup>
              <FormGroup label="Chapter / Reference">
                <input 
                  type="text" 
                  placeholder="e.g. Chapter 4"
                  value={formData.chapter}
                  onChange={(e) => setFormData({...formData, chapter: e.target.value})}
                  className="w-full bg-[#F1F5F9] border-none rounded-2xl px-5 py-4 text-slate-700 font-bold outline-none"
                />
              </FormGroup>
            </div>
          </div>
        </div>

        {/* Mistake Tracker for Topical */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="bg-red-50 w-10 h-10 rounded-xl flex items-center justify-center text-red-500">
                <i className="fas fa-exclamation-triangle"></i>
              </div>
              <h3 className="text-xl font-black text-[#1E293B]">Concept Blunders</h3>
            </div>
            <button 
              onClick={() => setIsMistakeModalOpen(true)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors"
            >
              Log Mistake
            </button>
          </div>

          <div className="space-y-3">
            {formData.mistakes.length === 0 ? (
              <p className="text-sm text-slate-400 italic">No mistakes logged for this session.</p>
            ) : (
              formData.mistakes.map(m => (
                <div key={m.id} className="p-4 bg-slate-50 rounded-2xl flex justify-between items-center group">
                  <div>
                    <p className="text-sm font-bold text-slate-700">{m.description}</p>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{m.category}</p>
                  </div>
                  <button 
                    onClick={() => setFormData(p => ({ ...p, mistakes: p.mistakes.filter(x => x.id !== m.id) }))}
                    className="text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="w-full lg:w-80 space-y-6">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 text-center">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Percentage</p>
          <p className="text-5xl font-black text-indigo-600 mb-6">{percentage !== null ? `${percentage}%` : '-'}</p>
          <div className="grid grid-cols-2 gap-3 mb-8">
            <input 
              type="text" 
              placeholder="Mark"
              value={formData.userMark}
              onChange={(e) => setFormData({...formData, userMark: e.target.value})}
              className="w-full bg-[#F1F5F9] border-none rounded-2xl px-3 py-4 text-center font-bold text-slate-700 outline-none"
            />
            <input 
              type="text" 
              placeholder="Total"
              value={formData.totalMarks}
              onChange={(e) => setFormData({...formData, totalMarks: e.target.value})}
              className="w-full bg-[#F1F5F9] border-none rounded-2xl px-3 py-4 text-center font-bold text-slate-700 outline-none"
            />
          </div>
          <button 
            onClick={handleLog}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-5 rounded-[2rem] shadow-xl shadow-indigo-100 transition-all text-lg mb-4"
          >
            Log Session
          </button>
          <button onClick={handleClear} className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600">Clear Form</button>
        </div>
      </div>

      <MistakeModal 
        isOpen={isMistakeModalOpen} 
        onClose={() => setIsMistakeModalOpen(false)} 
        onSave={handleAddMistake}
        paperName={formData.topicName || 'Current Topic'}
      />
    </div>
  );
};

export default LogTopicalForm;
