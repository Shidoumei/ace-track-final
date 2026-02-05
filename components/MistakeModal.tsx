
import React, { useState } from 'react';
import { Mistake, MistakeCategory } from '../types';

interface MistakeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (mistake: Omit<Mistake, 'id'>) => void;
  paperName: string;
}

const MistakeModal: React.FC<MistakeModalProps> = ({ isOpen, onClose, onSave, paperName }) => {
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<MistakeCategory>('Silly Error');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold">Log a Mistake</h3>
            <p className="text-xs text-slate-500">{paperName}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Mistake Category</label>
            <select 
              value={category}
              onChange={(e) => setCategory(e.target.value as MistakeCategory)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Silly Error">Silly Error (Calculation/Units)</option>
              <option value="Conceptual Gap">Conceptual Gap (Didn't know the topic)</option>
              <option value="Time Management">Time Management (Ran out of time)</option>
              <option value="Misread Question">Misread Question</option>
              <option value="Other">Other</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">What went wrong?</label>
            <textarea 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Forgot to convert km/h to m/s in Q4"
              rows={3}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
        
        <div className="p-6 bg-slate-50 flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-white transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={() => {
              if (description.trim()) {
                onSave({ category, description });
                setDescription('');
                onClose();
              }
            }}
            className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-indigo-700 transition-colors"
          >
            Save Mistake
          </button>
        </div>
      </div>
    </div>
  );
};

export default MistakeModal;
