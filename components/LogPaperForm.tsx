
import React, { useState, useEffect } from 'react';
import { Subject, PaperProgress, PaperStatus, WrongQuestion } from '../types';
import { calculateGrade } from '../utils/grades';

const FormGroup = ({ label, children }: { label: string, children?: React.ReactNode }) => (
  <div className="space-y-2">
    <label className="text-sm font-bold text-[#1E293B] block">{label}</label>
    {children}
  </div>
);

interface LogPaperFormProps {
  subjects: Subject[];
  onLog: (progress: PaperProgress) => void;
}

const LogPaperForm: React.FC<LogPaperFormProps> = ({ subjects, onLog }) => {
  const [formData, setFormData] = useState({
    subjectId: '',
    paperType: '',
    customPaperType: '',
    year: '',
    customYear: '',
    session: '',
    customSession: '',
    variant: '',
    customVariant: '',
    dateCompleted: new Date().toISOString().split('T')[0],
    mins: '',
    secs: '',
    timeMode: 'Manual' as 'Manual' | 'Timer',
    userMark: '',
    totalMarks: '',
    wrongQuestions: [] as WrongQuestion[]
  });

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
      paperType: '',
      customPaperType: '',
      year: '',
      customYear: '',
      session: '',
      customSession: '',
      variant: '',
      customVariant: '',
      dateCompleted: new Date().toISOString().split('T')[0],
      mins: '',
      secs: '',
      timeMode: 'Manual',
      userMark: '',
      totalMarks: '',
      wrongQuestions: []
    });
  };

  const addQuestion = () => {
    setFormData(prev => ({
      ...prev,
      wrongQuestions: [...prev.wrongQuestions, { id: Date.now().toString(), number: '' }]
    }));
  };

  const removeQuestion = (id: string) => {
    setFormData(prev => ({
      ...prev,
      wrongQuestions: prev.wrongQuestions.filter(q => q.id !== id)
    }));
  };

  const updateQuestion = (id: string, val: string) => {
    setFormData(prev => ({
      ...prev,
      wrongQuestions: prev.wrongQuestions.map(q => q.id === id ? { ...q, number: val } : q)
    }));
  };

  const handleLog = () => {
    if (!formData.subjectId) return alert("Please select a subject");
    if (!formData.userMark || !formData.totalMarks) return alert("Please enter marks");
    
    const finalYear = parseInt(formData.year === 'Custom' ? formData.customYear : formData.year);
    const finalSession = formData.session === 'Custom' ? formData.customSession : formData.session;
    const finalVariant = parseInt(formData.variant === 'Custom' ? formData.customVariant : formData.variant);
    const finalType = formData.paperType === 'Custom' ? formData.customPaperType : formData.paperType;

    const paperId = `manual-${formData.subjectId}-${Date.now()}`;
    const timeInSeconds = (parseInt(formData.mins || '0') * 60) + parseInt(formData.secs || '0');

    onLog({
      paperId,
      subjectId: formData.subjectId,
      status: PaperStatus.COMPLETED,
      userMark: parseFloat(formData.userMark),
      totalMarks: parseFloat(formData.totalMarks),
      score: percentage || 0,
      timeTaken: timeInSeconds,
      dateCompleted: formData.dateCompleted,
      wrongQuestions: formData.wrongQuestions.filter(q => q.number.trim() !== ''),
      year: isNaN(finalYear) ? undefined : finalYear,
      session: finalSession || 'Log Session',
      variant: isNaN(finalVariant) ? undefined : finalVariant,
      component: finalType || 'Exam'
    });

    handleClear();
    alert("Past paper session saved to memory.");
  };

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div className="lg:col-span-8 space-y-8">
        <div className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-sm border border-slate-100 relative">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-blue-50 w-10 h-10 rounded-xl flex items-center justify-center text-blue-600">
              <i className="far fa-file-alt text-lg"></i>
            </div>
            <h3 className="text-xl font-black text-[#1E293B]">Session Details</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <FormGroup label="Subject">
              <div className="relative">
                <select 
                  value={formData.subjectId}
                  onChange={(e) => setFormData({...formData, subjectId: e.target.value})}
                  className="w-full bg-[#F1F5F9] border-none rounded-2xl px-5 py-4 text-slate-700 font-bold outline-none appearance-none cursor-pointer focus:ring-4 focus:ring-blue-500/5 transition-all"
                >
                  <option value="">Select subject</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <i className="fas fa-chevron-down absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-xs"></i>
              </div>
            </FormGroup>
            <FormGroup label="Paper Component">
              <div className="relative">
                {formData.paperType === 'Custom' ? (
                  <input 
                    type="text"
                    placeholder="Enter type (e.g. Mock 1)"
                    value={formData.customPaperType}
                    onChange={(e) => setFormData({...formData, customPaperType: e.target.value})}
                    className="w-full bg-[#F1F5F9] border-none rounded-2xl px-5 py-4 text-slate-700 font-bold outline-none"
                    autoFocus
                  />
                ) : (
                  <select 
                    value={formData.paperType}
                    onChange={(e) => setFormData({...formData, paperType: e.target.value})}
                    className="w-full bg-[#F1F5F9] border-none rounded-2xl px-5 py-4 text-slate-700 font-bold outline-none appearance-none cursor-pointer"
                  >
                    <option value="">Select paper component</option>
                    <option value="P1">Paper 1</option>
                    <option value="P2">Paper 2</option>
                    <option value="P3">Paper 3</option>
                    <option value="P4">Paper 4</option>
                    <option value="Custom">Manual Entry...</option>
                  </select>
                )}
                {formData.paperType !== 'Custom' && <i className="fas fa-chevron-down absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-xs"></i>}
              </div>
            </FormGroup>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormGroup label="Exam Year">
              <div className="relative">
                {formData.year === 'Custom' ? (
                  <input 
                    type="text" 
                    placeholder="Year"
                    value={formData.customYear}
                    onChange={(e) => setFormData({...formData, customYear: e.target.value})}
                    className="w-full bg-[#F1F5F9] border-none rounded-2xl px-5 py-4 text-slate-700 font-bold outline-none"
                    autoFocus
                  />
                ) : (
                  <select 
                    value={formData.year}
                    onChange={(e) => setFormData({...formData, year: e.target.value})}
                    className="w-full bg-[#F1F5F9] border-none rounded-2xl px-5 py-4 text-slate-700 font-bold outline-none appearance-none cursor-pointer"
                  >
                    <option value="">Select year</option>
                    {[2026, 2025, 2024, 2023, 2022, 2021, 2020].map(y => <option key={y} value={y}>{y}</option>)}
                    <option value="Custom">Other...</option>
                  </select>
                )}
                {formData.year !== 'Custom' && <i className="fas fa-chevron-down absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-xs"></i>}
              </div>
            </FormGroup>
            <FormGroup label="Exam Session">
              <div className="relative">
                {formData.session === 'Custom' ? (
                  <input 
                    type="text" 
                    placeholder="Session name"
                    value={formData.customSession}
                    onChange={(e) => setFormData({...formData, customSession: e.target.value})}
                    className="w-full bg-[#F1F5F9] border-none rounded-2xl px-5 py-4 text-slate-700 font-bold outline-none"
                  />
                ) : (
                  <select 
                    value={formData.session}
                    onChange={(e) => setFormData({...formData, session: e.target.value})}
                    className="w-full bg-[#F1F5F9] border-none rounded-2xl px-5 py-4 text-slate-700 font-bold outline-none appearance-none cursor-pointer"
                  >
                    <option value="">Select session</option>
                    <option value="May/June">May/June</option>
                    <option value="Oct/Nov">Oct/Nov</option>
                    <option value="Feb/March">Feb/March</option>
                    <option value="Custom">Other...</option>
                  </select>
                )}
                {formData.session !== 'Custom' && <i className="fas fa-chevron-down absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-xs"></i>}
              </div>
            </FormGroup>
            <FormGroup label="Variant">
              <div className="relative">
                {formData.variant === 'Custom' ? (
                  <input 
                    type="text" 
                    placeholder="Variant"
                    value={formData.customVariant}
                    onChange={(e) => setFormData({...formData, customVariant: e.target.value})}
                    className="w-full bg-[#F1F5F9] border-none rounded-2xl px-5 py-4 text-slate-700 font-bold outline-none"
                  />
                ) : (
                  <select 
                    value={formData.variant}
                    onChange={(e) => setFormData({...formData, variant: e.target.value})}
                    className="w-full bg-[#F1F5F9] border-none rounded-2xl px-5 py-4 text-slate-700 font-bold outline-none appearance-none cursor-pointer"
                  >
                    <option value="">Select variant</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="Custom">Other...</option>
                  </select>
                )}
                {formData.variant !== 'Custom' && <i className="fas fa-chevron-down absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-xs"></i>}
              </div>
            </FormGroup>
          </div>
        </div>

        <div className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-emerald-50 w-10 h-10 rounded-xl flex items-center justify-center text-emerald-500">
              <i className="fas fa-chart-line text-lg"></i>
            </div>
            <h3 className="text-xl font-black text-[#1E293B]">Performance Data</h3>
          </div>

          <div className="flex flex-col md:flex-row items-start gap-8 mb-10">
            <div className="flex-1 grid grid-cols-2 gap-6 w-full">
              <FormGroup label="Your Score">
                <input 
                  type="number" 
                  placeholder="Marks"
                  value={formData.userMark}
                  onChange={(e) => setFormData({...formData, userMark: e.target.value})}
                  className="w-full bg-[#F1F5F9] border-none rounded-2xl px-6 py-4 text-slate-700 font-bold outline-none focus:ring-4 focus:ring-blue-500/5 transition-all"
                />
              </FormGroup>
              <FormGroup label="Max Marks">
                <input 
                  type="number" 
                  placeholder="Total"
                  value={formData.totalMarks}
                  onChange={(e) => setFormData({...formData, totalMarks: e.target.value})}
                  className="w-full bg-[#F1F5F9] border-none rounded-2xl px-6 py-4 text-slate-700 font-bold outline-none focus:ring-4 focus:ring-blue-500/5 transition-all"
                />
              </FormGroup>
            </div>
            
            <div className="w-full md:w-48 bg-[#F8FAFC] rounded-[3rem] flex flex-col items-center justify-center p-8 border border-slate-50 shadow-inner">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Percentage</p>
              <p className="text-4xl font-black text-blue-600">{percentage !== null ? `${percentage}%` : '-'}</p>
            </div>
          </div>

          <div className="space-y-4 pt-6 border-t border-slate-50">
            <div className="flex justify-between items-center">
              <h4 className="text-sm font-bold text-[#1E293B]">Flagged Questions</h4>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Identify areas for review</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {formData.wrongQuestions.map((q) => (
                <div key={q.id} className="flex items-center gap-2 bg-[#F1F5F9] px-4 py-2.5 rounded-xl group transition-all hover:bg-slate-200">
                  <input 
                    type="text" 
                    placeholder="Q#"
                    value={q.number}
                    onChange={(e) => updateQuestion(q.id, e.target.value)}
                    className="bg-transparent border-none w-10 text-xs font-bold text-slate-700 focus:outline-none"
                    autoFocus
                  />
                  <button onClick={() => removeQuestion(q.id)} className="text-slate-400 hover:text-red-500 transition-colors">
                    <i className="fas fa-times text-[10px]"></i>
                  </button>
                </div>
              ))}
              <button 
                onClick={addQuestion}
                className="flex items-center gap-2 px-6 py-2.5 rounded-full border-2 border-slate-100 text-slate-500 hover:border-blue-200 hover:text-blue-600 transition-all font-bold text-[10px] uppercase tracking-widest"
              >
                <i className="fas fa-plus"></i> Add Question
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-amber-50 w-10 h-10 rounded-xl flex items-center justify-center text-amber-500">
              <i className="far fa-calendar-check"></i>
            </div>
            <h3 className="text-xl font-black text-[#1E293B]">Completion Log</h3>
          </div>

          <FormGroup label="Completion Date">
            <input 
              type="date" 
              value={formData.dateCompleted}
              onChange={(e) => setFormData({...formData, dateCompleted: e.target.value})}
              className="w-full bg-[#F1F5F9] border-none rounded-2xl px-5 py-4 text-slate-700 font-bold outline-none focus:ring-4 focus:ring-blue-500/5"
            />
          </FormGroup>

          <div className="mt-8 space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-[#1E293B]">Time Taken</label>
              <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Optional</span>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <input 
                  type="text" 
                  placeholder="Mins" 
                  value={formData.mins}
                  onChange={(e) => setFormData({...formData, mins: e.target.value})}
                  className="w-full bg-[#F1F5F9] border-none rounded-2xl px-4 py-4 text-center font-bold text-slate-700 outline-none"
                />
              </div>
              <span className="font-bold text-slate-300">:</span>
              <div className="flex-1">
                <input 
                  type="text" 
                  placeholder="Secs" 
                  value={formData.secs}
                  onChange={(e) => setFormData({...formData, secs: e.target.value})}
                  className="w-full bg-[#F1F5F9] border-none rounded-2xl px-4 py-4 text-center font-bold text-slate-700 outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <button 
            onClick={handleLog}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-6 rounded-[2.5rem] shadow-xl shadow-blue-500/20 transition-all text-lg active:scale-95 flex items-center justify-center gap-3"
          >
            Save to History
          </button>
          
          <button 
            onClick={handleClear}
            className="w-full text-slate-400 hover:text-slate-600 font-bold py-2 transition-colors text-[10px] uppercase tracking-widest"
          >
            Reset Form
          </button>
        </div>
      </div>
    </div>
  );
};

export default LogPaperForm;
