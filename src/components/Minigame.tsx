import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export const Minigame = () => {
  const [stage, setStage] = useState<'balloons' | 'cake' | 'end'>('balloons');
  
  // Balloon logic
  const [balloons, setBalloons] = useState([
    { id: 1, popped: false, color: 'bg-rose-400', left: '10%' },
    { id: 2, popped: false, color: 'bg-pink-400', left: '30%' },
    { id: 3, popped: false, color: 'bg-purple-400', left: '50%' },
    { id: 4, popped: false, color: 'bg-fuchsia-400', left: '70%' },
    { id: 5, popped: false, color: 'bg-red-400', left: '90%' },
  ]);

  // Cake logic
  const [candles, setCandles] = useState([
    { id: 1, lit: true },
    { id: 2, lit: true },
    { id: 3, lit: true },
  ]);

  const popBalloon = (id: number) => {
    setBalloons(prev => prev.map(b => b.id === id ? { ...b, popped: true } : b));
    if (balloons.filter(b => !b.popped).length === 1) { // This click pops the last one
      setTimeout(() => setStage('cake'), 1000);
    }
  };

  const blowCandle = (id: number) => {
    setCandles(prev => prev.map(c => c.id === id ? { ...c, lit: false } : c));
    if (candles.filter(c => c.lit).length === 1) { // This click blows the last one
      setTimeout(() => setStage('end'), 1000);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-20 relative z-20 w-full">
      <AnimatePresence mode="wait">
        {stage === 'balloons' && (
          <motion.div key="balloons" initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} className="text-center w-full">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-12 font-serif px-4">Tap to pop the balloons! 🎈</h2>
            <div className="relative h-64 w-full max-w-md mx-auto">
              {balloons.map(b => (
                !b.popped && (
                  <motion.div 
                    key={b.id}
                    className={`absolute bottom-0 w-16 h-20 rounded-[50%] cursor-pointer ${b.color} shadow-lg`}
                    style={{ left: b.left }}
                    animate={{ y: [0, -20, 0] }}
                    transition={{ repeat: Infinity, duration: 2 + Math.random() }}
                    onClick={() => popBalloon(b.id)}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                     <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-r-[6px] border-b-[8px] border-l-transparent border-r-transparent border-b-current opacity-80" />
                  </motion.div>
                )
              ))}
            </div>
          </motion.div>
        )}

        {stage === 'cake' && (
          <motion.div key="cake" initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} className="text-center w-full">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-12 font-serif px-4">Tap to blow out the candles! 🎂</h2>
            <div className="relative w-64 h-64 mx-auto flex flex-col items-center justify-end pb-8">
              {/* Cake body */}
              <div className="w-48 h-24 bg-rose-200 rounded-xl relative border-b-8 border-rose-300 shadow-xl">
                 <div className="absolute top-0 w-full h-4 bg-white/60 rounded-t-xl"></div>
                 {/* Candles */}
                 <div className="absolute -top-12 w-full flex justify-around px-4">
                    {candles.map(c => (
                      <div key={c.id} className="w-4 h-12 bg-yellow-100 border-2 border-yellow-200 relative cursor-pointer group" onClick={() => blowCandle(c.id)}>
                        {/* Flame */}
                        <AnimatePresence>
                          {c.lit && (
                            <motion.div 
                              initial={{scale: 1}} exit={{scale: 0, opacity: 0}}
                              animate={{ scale: [1, 1.1, 1] }} transition={{repeat: Infinity, duration: 0.5}}
                              className="absolute -top-8 left-1/2 -translate-x-1/2 w-6 h-8 bg-gradient-to-t from-orange-400 to-yellow-300 rounded-b-full rounded-t-full shadow-[0_0_15px_rgba(255,165,0,0.8)] group-hover:scale-110 transition-transform"
                            />
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                 </div>
              </div>
            </div>
          </motion.div>
        )}

        {stage === 'end' && (
          <motion.div key="end" initial={{opacity: 0, scale: 0.8}} animate={{opacity: 1, scale: 1}} className="text-center w-full max-w-2xl bg-white/60 backdrop-blur-xl p-8 md:p-12 rounded-[40px] shadow-2xl border border-white/50 mx-4">
            <h2 className="text-2xl md:text-4xl font-bold text-rose-500 mb-6 font-serif leading-relaxed">Thank you for coming into my life</h2>
            <p className="text-xl md:text-2xl text-slate-700 font-serif mb-8">Happy Birthday.</p>
            <p className="text-lg md:text-xl text-rose-400 italic">I hope all your wishes come true ✨</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
