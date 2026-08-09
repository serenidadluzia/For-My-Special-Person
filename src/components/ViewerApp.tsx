import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gift, Lock, PartyPopper } from 'lucide-react';
import { FloatingBalloons } from './FloatingBalloons';
import { GreetingConfig, ContentItem } from '../types';
import { TextSequenceViewer, ChecklistViewer } from './SpecialContent';
import { Minigame } from './Minigame';

import { Link } from 'react-router-dom';

const getYoutubeId = (url: string) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

export const ViewerApp = () => {
  const [step, setStep] = useState<'password' | 'opening' | 'gift' | 'content' | 'minigame'>('password');
  const [passwordInput, setPasswordInput] = useState('');
  const [error, setError] = useState('');
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [greeting, setGreeting] = useState<GreetingConfig | null>(null);
  const [ytVideoId, setYtVideoId] = useState<string | null>(null);
  const [revealedCount, setRevealedCount] = useState(1);

  const startMusic = (musicUrl?: string) => {
    if (musicUrl && !isPlayingMusic) {
      const ytId = getYoutubeId(musicUrl);
      if (ytId) {
        setYtVideoId(ytId);
        setIsPlayingMusic(true);
      } else {
        const audio = new Audio(musicUrl);
        audio.loop = true;
        audio.play().catch(e => console.log('Audio autoplay blocked:', e));
        setIsPlayingMusic(true);
      }
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/verify-friend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput })
      });
      const data = await res.json();
      if (data.success && data.greeting) {
        setGreeting(data.greeting);
        startMusic(data.greeting.musicUrl);
        setStep('opening');
      } else {
        setError(data.message || 'Incorrect password');
      }
    } catch (err) {
      setError('An error occurred');
    }
  };

  const renderPassword = () => (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="flex flex-col items-center justify-center min-h-screen z-10 relative w-full px-6"
    >
      <div className='relative group w-full max-w-md'>
        <div className='absolute -inset-4 bg-white/30 backdrop-blur-xl rounded-[40px] border border-white/50 shadow-2xl'></div>
        <div className='relative bg-white p-12 rounded-[32px] shadow-sm flex flex-col items-center justify-center text-center space-y-6 w-full'>
          <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center relative">
            <Lock className="w-10 h-10 text-rose-500" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">My Special Person</h2>
          <form onSubmit={handlePasswordSubmit} className="w-full space-y-4">
            <input 
              type="password"
              placeholder="Enter password"
              className="w-full px-4 py-3 rounded-full border border-rose-200 focus:border-rose-400 focus:outline-none text-center text-lg text-slate-700 bg-rose-50/50"
              value={passwordInput}
              onChange={e => setPasswordInput(e.target.value)}
            />
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            <button 
              type="submit" 
              className="w-full py-4 bg-rose-500 hover:bg-rose-600 text-white rounded-full font-bold shadow-lg shadow-rose-200 transition-all active:scale-95"
            >
              Unlock
            </button>
          </form>
        </div>
      </div>
    </motion.div>
  );

  const renderOpening = () => (
    <motion.div 
      key="opening"
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="flex flex-col items-center justify-center min-h-screen z-10 relative px-6 text-center pt-24 pb-12 w-full"
    >
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 1.5 }}
        className="max-w-2xl bg-white/40 backdrop-blur-xl p-8 md:p-12 rounded-[40px] shadow-2xl border border-white/50 w-full"
      >
        <p className="whitespace-pre-wrap text-lg md:text-xl font-serif text-slate-700 leading-relaxed italic">
          {greeting?.openingText}
        </p>
        <motion.button 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 3 }}
          onClick={() => setStep('gift')}
          className="mt-12 px-10 py-4 bg-rose-500 text-white rounded-full font-bold shadow-lg shadow-rose-200 hover:bg-rose-600 active:scale-95 transition-all"
        >
          Continue
        </motion.button>
      </motion.div>
    </motion.div>
  );

  const renderGift = () => (
    <motion.div 
      key="gift"
      initial={{ opacity: 0, scale: 0.8 }} 
      animate={{ opacity: 1, scale: 1 }} 
      exit={{ opacity: 0, scale: 1.2 }}
      className="flex flex-col items-center justify-center min-h-screen z-10 relative cursor-pointer px-6"
      onClick={() => setStep('content')}
    >
      <div className='relative group'>
        <div className='absolute -inset-4 bg-white/30 backdrop-blur-xl rounded-[40px] border border-white/50 shadow-2xl'></div>
        <div className='relative bg-white p-12 rounded-[32px] shadow-sm flex flex-col items-center justify-center text-center space-y-6 w-full max-w-[440px] mx-auto'>
          
          <motion.div 
            animate={{ rotate: [-2, 2, -2] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            className='w-32 h-32 bg-rose-50 rounded-full flex items-center justify-center relative'
          >
            <div className='absolute -top-2 w-full flex justify-center'>
              <div className='w-12 h-6 bg-rose-500 rounded-full blur-[10px] opacity-20'></div>
            </div>
            <Gift className="w-20 h-20 text-rose-500" />
          </motion.div>
          
          <div className='space-y-2'>
            <h3 className='text-2xl font-bold text-slate-800'>Your Digital Gift</h3>
            <p className='text-slate-500 text-sm'>A collection of memories just for you</p>
          </div>
          
          <button className='bg-rose-500 text-white px-10 py-4 rounded-full font-bold shadow-lg shadow-rose-200 hover:bg-rose-600 active:scale-95 transition-all w-full'>
            Click to Open
          </button>
        </div>
      </div>
    </motion.div>
  );

  const renderContent = () => (
    <motion.div 
      key="content"
      initial={{ opacity: 0, y: 50 }} 
      animate={{ opacity: 1, y: 0 }} 
      className="min-h-screen z-10 relative py-20 px-6 max-w-4xl mx-auto w-full"
    >
      <div className="text-center mb-16 space-y-4">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tighter text-slate-800 pt-4">Happy Birthday! 🤍</h1>
      </div>

      <div className="space-y-16">
        {greeting?.contents.slice(0, revealedCount).map((item, index) => (
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            key={item.id} 
            className="relative group"
          >
            <div className='absolute -inset-4 bg-white/30 backdrop-blur-xl rounded-[40px] border border-white/50 shadow-2xl'></div>
            <div className="relative bg-white p-8 md:p-12 rounded-[32px] shadow-sm flex flex-col space-y-6 w-full items-center">
              {item.type === 'text' && (
                <p className="text-lg md:text-xl text-slate-700 text-center font-serif leading-relaxed">{item.content}</p>
              )}
              {item.type === 'image' && (
                <div className="space-y-6 w-full">
                  {item.url && (
                    <img src={item.url} alt="Memory" className="w-full max-h-[60vh] object-contain rounded-2xl mx-auto shadow-md border border-rose-50" />
                  )}
                  {item.content && (
                    <p className="text-center text-slate-600 italic font-serif text-lg">{item.content}</p>
                  )}
                </div>
              )}
              {item.type === 'video' && (
                <div className="space-y-6 w-full">
                  {item.url && (
                    <video src={item.url} controls className="w-full max-h-[60vh] rounded-2xl mx-auto bg-black/5 shadow-md border border-rose-50" />
                  )}
                  {item.content && (
                    <p className="text-center text-slate-600 italic font-serif text-lg">{item.content}</p>
                  )}
                </div>
              )}
              {item.type === 'text-sequence' && (
                <TextSequenceViewer text={item.content} />
              )}
              {item.type === 'checklist' && (
                <ChecklistViewer text={item.content} />
              )}

              {index === revealedCount - 1 && index < greeting.contents.length - 1 && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-8 pt-8 border-t border-rose-100 w-full text-center"
                >
                  <button 
                    onClick={() => setRevealedCount(prev => prev + 1)}
                    className="px-8 py-3 bg-rose-500 hover:bg-rose-600 text-white rounded-full font-bold shadow-md shadow-rose-200 transition-all active:scale-95 text-sm"
                  >
                    Reveal Next Message 💌
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
      
      {revealedCount >= (greeting?.contents.length || 0) && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center mt-20 pb-20"
        >
          <button 
            onClick={() => setStep('minigame')}
            className="px-10 py-4 bg-rose-500 text-white rounded-full font-bold shadow-lg shadow-rose-200 hover:bg-rose-600 active:scale-95 transition-all"
          >
            Next Special Surprise ✨
          </button>
        </motion.div>
      )}
    </motion.div>
  );

  const renderMinigame = () => (
    <motion.div
      key="minigame"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center justify-center min-h-screen w-full relative z-10"
    >
      <Minigame />
    </motion.div>
  );

  return (
    <div 
      className="min-h-screen relative font-sans flex flex-col items-center justify-center overflow-x-hidden selection:bg-pink-200"
      style={{ background: 'radial-gradient(circle at 0% 0%, #fff5f7 0%, #fce7f3 50%, #fae8ff 100%)' }}
    >
      <div className='absolute top-[-50px] right-[-50px] w-64 h-64 rounded-full bg-pink-200 opacity-30 blur-3xl'></div>
      <div className='absolute bottom-[-100px] left-[-100px] w-96 h-96 rounded-full bg-purple-200 opacity-40 blur-3xl'></div>

      <div className='absolute inset-0 pointer-events-none opacity-40 z-0'>
        <div className='absolute top-20 left-10 w-8 h-12 bg-rose-400 rounded-t-full rounded-b-lg' style={{transform: 'rotate(-15deg)'}}></div>
        <div className='absolute top-40 right-20 w-10 h-14 bg-pink-400 rounded-t-full rounded-b-lg' style={{transform: 'rotate(10deg)'}}></div>
        <div className='absolute bottom-20 right-40 w-12 h-16 bg-purple-400 rounded-t-full rounded-b-lg' style={{transform: 'rotate(-5deg)'}}></div>
      </div>

      <nav className='absolute top-0 left-0 w-full p-8 flex justify-between items-center z-20 pointer-events-none'>
        <div className='text-rose-600 font-bold tracking-widest text-sm uppercase drop-shadow-sm'>For My Special Person</div>
        {step !== 'password' && greeting && (
          <div className='flex gap-4 items-center pointer-events-auto'>
            <span className='text-xs text-rose-400 font-medium hidden sm:inline'>Unlocked</span>
            <div className='w-8 h-8 rounded-full bg-white border-2 border-rose-200 flex items-center justify-center text-rose-500 shadow-sm'>
              <Lock className='w-4 h-4' />
            </div>
          </div>
        )}
      </nav>

      <div className="absolute bottom-4 right-4 z-50">
        <Link to="/admin" className="opacity-10 hover:opacity-50 transition-opacity" title="Admin Login">
          <Lock className="w-4 h-4 text-rose-800" />
        </Link>
      </div>

      <FloatingBalloons />
      
      {ytVideoId && isPlayingMusic && (
        <iframe
          width="0"
          height="0"
          src={`https://www.youtube.com/embed/${ytVideoId}?autoplay=1&loop=1&playlist=${ytVideoId}`}
          title="Background Music"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="hidden"
        ></iframe>
      )}

      <AnimatePresence mode="wait">
        {step === 'password' && renderPassword()}
        {step === 'opening' && renderOpening()}
        {step === 'gift' && renderGift()}
        {step === 'content' && renderContent()}
        {step === 'minigame' && renderMinigame()}
      </AnimatePresence>
    </div>
  );
};

