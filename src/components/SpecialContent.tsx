import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check } from 'lucide-react';

export const TextSequenceViewer = ({ text }: { text: string }) => {
  const lines = text.split('\n').filter(l => l.trim() !== '');
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    if (currentIndex < lines.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  if (lines.length === 0) return null;

  return (
    <div className="flex flex-col items-center space-y-8 w-full py-4">
      <AnimatePresence mode="wait">
        <motion.div 
          key={currentIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
          className="text-lg md:text-xl text-slate-700 text-center font-serif leading-relaxed min-h-[100px] flex items-center justify-center w-full"
        >
          <p className="whitespace-pre-wrap">{lines[currentIndex]}</p>
        </motion.div>
      </AnimatePresence>
      {currentIndex < lines.length - 1 ? (
        <button 
          onClick={handleNext}
          className="px-6 py-3 bg-rose-100 hover:bg-rose-200 text-rose-600 rounded-full text-sm font-bold transition-all hover:scale-105 active:scale-95 shadow-sm"
        >
          Click to read more...
        </button>
      ) : (
        <div className="px-6 py-2 text-rose-400 text-sm italic font-medium">
          End of message
        </div>
      )}
    </div>
  );
};

export const ChecklistViewer = ({ text }: { text: string }) => {
  const items = text.split('\n').filter(l => l.trim() !== '');
  const [checkedState, setCheckedState] = useState<boolean[]>(new Array(items.length).fill(false));

  const toggleCheck = (index: number) => {
    const updated = [...checkedState];
    updated[index] = !updated[index];
    setCheckedState(updated);
  };

  if (items.length === 0) return null;

  return (
    <div className="space-y-4 w-full max-w-md mx-auto py-4">
      <h3 className="text-xl font-bold text-slate-800 mb-6 text-center font-serif">A Little Reminder 🤍</h3>
      <div className="space-y-3">
        {items.map((item, index) => (
          <div 
            key={index} 
            className="flex items-center gap-4 p-4 bg-white/50 rounded-2xl cursor-pointer hover:bg-white/70 transition-colors border border-rose-100 shadow-sm"
            onClick={() => toggleCheck(index)}
          >
            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all flex-shrink-0 ${checkedState[index] ? 'bg-rose-400 border-rose-400' : 'border-rose-300'}`}>
              {checkedState[index] && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
            </div>
            <span className={`text-slate-700 font-medium transition-all ${checkedState[index] ? 'line-through opacity-50' : ''}`}>
              {item}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
