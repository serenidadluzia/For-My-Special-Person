import React, { useState, useEffect } from 'react';
import { AppConfig, GreetingConfig, ContentItem } from '../types';
import { Plus, Trash2, Save, GripVertical, Image as ImageIcon, Film, Type, Music, Check, ArrowLeft, Users } from 'lucide-react';

export const AdminApp = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  
  const [selectedGreetingId, setSelectedGreetingId] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/admin/full-config?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`);
      if (res.ok) {
        const data = await res.json();
        setConfig(data);
        setIsAuthenticated(true);
        setError('');
      } else {
        setError('Incorrect admin credentials');
      }
    } catch (err) {
      setError('Failed to login');
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminUsername: username, adminPassword: password, config })
      });
      if (res.ok) {
        alert('Configuration saved successfully!');
      } else {
        alert('Failed to save configuration');
      }
    } catch (err) {
      alert('Error saving configuration');
    } finally {
      setIsSaving(false);
    }
  };

  const addNewGreeting = () => {
    if (!config) return;
    const newGreeting: GreetingConfig = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'New Friend',
      password: '',
      musicUrl: '',
      openingText: `For someone very special\n\nToday is a little reminder\nthat the world became a little brighter\nthe day you were born.\n\nAnd somehow, I feel lucky\nthat our paths crossed.\nSo, before anything else,\nI just want you to know\n\nYou are someone worth celebrating.\nNot just today, but every day.\n\nHappy Birthday. 🤍\n\nNow, let’s make this day a little more special for you.\n\n(Aca)`,
      contents: []
    };
    setConfig({
      ...config,
      greetings: [...(config.greetings || []), newGreeting]
    });
    setSelectedGreetingId(newGreeting.id);
  };

  const deleteGreeting = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!config) return;
    if (confirm('Are you sure you want to delete this greeting?')) {
      setConfig({
        ...config,
        greetings: config.greetings.filter(g => g.id !== id)
      });
      if (selectedGreetingId === id) {
        setSelectedGreetingId(null);
      }
    }
  };

  const updateSelectedGreeting = (updates: Partial<GreetingConfig>) => {
    if (!config || !selectedGreetingId) return;
    setConfig({
      ...config,
      greetings: config.greetings.map(g => 
        g.id === selectedGreetingId ? { ...g, ...updates } : g
      )
    });
  };

  const addContent = (type: 'text' | 'image' | 'video' | 'text-sequence' | 'checklist') => {
    if (!config || !selectedGreetingId) return;
    const greeting = config.greetings.find(g => g.id === selectedGreetingId);
    if (!greeting) return;
    
    const newContent: ContentItem = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      content: '',
      url: ''
    };
    updateSelectedGreeting({ contents: [...greeting.contents, newContent] });
  };

  const removeContent = (id: string) => {
    if (!config || !selectedGreetingId) return;
    const greeting = config.greetings.find(g => g.id === selectedGreetingId);
    if (!greeting) return;
    
    updateSelectedGreeting({ contents: greeting.contents.filter(c => c.id !== id) });
  };

  const handleImageUpload = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateContent(id, 'url', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const updateContent = (id: string, field: keyof ContentItem, value: string) => {
    if (!config || !selectedGreetingId) return;
    const greeting = config.greetings.find(g => g.id === selectedGreetingId);
    if (!greeting) return;
    
    updateSelectedGreeting({
      contents: greeting.contents.map(c => c.id === id ? { ...c, [field]: value } : c)
    });
  };

  if (!isAuthenticated) {
    return (
      <div 
        className="min-h-screen relative font-sans flex items-center justify-center p-4 selection:bg-pink-200"
        style={{ background: 'radial-gradient(circle at 0% 0%, #fff5f7 0%, #fce7f3 50%, #fae8ff 100%)' }}
      >
        <div className='absolute top-[-50px] right-[-50px] w-64 h-64 rounded-full bg-pink-200 opacity-30 blur-3xl'></div>
        <div className='absolute bottom-[-100px] left-[-100px] w-96 h-96 rounded-full bg-purple-200 opacity-40 blur-3xl'></div>

        <form onSubmit={handleLogin} className="relative bg-white/60 backdrop-blur-xl p-8 rounded-[32px] shadow-sm border border-white/50 max-w-sm w-full z-10">
          <div className="absolute -inset-4 bg-white/30 backdrop-blur-xl rounded-[40px] border border-white/50 shadow-2xl -z-10"></div>
          
          <h2 className="text-2xl font-bold mb-6 text-slate-800 text-center">Admin Login</h2>
          <div className="space-y-4 mb-6">
            <input 
              type="text"
              className="w-full px-4 py-3 border border-rose-200 rounded-full focus:ring-2 focus:ring-rose-400 focus:outline-none bg-white text-slate-700"
              placeholder="Username"
              value={username}
              onChange={e => setUsername(e.target.value)}
            />
            <input 
              type="password"
              className="w-full px-4 py-3 border border-rose-200 rounded-full focus:ring-2 focus:ring-rose-400 focus:outline-none bg-white text-slate-700"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>
          {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
          <button type="submit" className="w-full bg-rose-500 text-white py-3 rounded-full font-bold hover:bg-rose-600 transition-all shadow-lg shadow-rose-200 active:scale-95">
            Login
          </button>
        </form>
      </div>
    );
  }

  if (!config) return null;

  const selectedGreeting = config.greetings?.find(g => g.id === selectedGreetingId);

  return (
    <div 
      className="min-h-screen relative font-sans p-6 md:p-12 selection:bg-pink-200"
      style={{ background: 'radial-gradient(circle at 0% 0%, #fff5f7 0%, #fce7f3 50%, #fae8ff 100%)' }}
    >
      <div className='fixed top-[-50px] right-[-50px] w-64 h-64 rounded-full bg-pink-200 opacity-30 blur-3xl pointer-events-none'></div>
      <div className='fixed bottom-[-100px] left-[-100px] w-96 h-96 rounded-full bg-purple-200 opacity-40 blur-3xl pointer-events-none'></div>

      <div className="max-w-4xl mx-auto space-y-8 relative z-10">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white/60 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-white/50 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Global Configuration</h1>
            <p className="text-slate-500 text-sm">Manage greetings for your special people</p>
          </div>
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-6 py-3 rounded-full font-bold transition-all shadow-lg shadow-rose-200 active:scale-95 disabled:opacity-50"
          >
            <Save size={18} />
            {isSaving ? 'Saving...' : 'Save All Changes'}
          </button>
        </div>

        {!selectedGreetingId ? (
          <div className="bg-white/60 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-white/50 space-y-6">
            <div className="flex justify-between items-center border-b border-rose-100 pb-4">
              <h2 className="font-semibold text-lg text-slate-800 flex items-center gap-2">
                <Users size={20} /> Manage Greetings
              </h2>
              <button 
                onClick={addNewGreeting}
                className="flex items-center gap-2 bg-white text-rose-500 border-2 border-rose-200 hover:bg-rose-50 px-4 py-2 rounded-full font-bold transition-all shadow-sm active:scale-95 text-sm"
              >
                <Plus size={16} /> Add New
              </button>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              {config.greetings?.map(greeting => (
                <div 
                  key={greeting.id} 
                  onClick={() => setSelectedGreetingId(greeting.id)}
                  className="bg-white p-4 rounded-2xl border-2 border-rose-100 hover:border-rose-300 cursor-pointer transition-all flex justify-between items-center group shadow-sm hover:shadow-md"
                >
                  <div>
                    <h3 className="font-bold text-slate-800">{greeting.name}</h3>
                    <p className="text-xs text-slate-500">Password: {greeting.password || 'none'}</p>
                  </div>
                  <button 
                    onClick={(e) => deleteGreeting(greeting.id, e)}
                    className="text-slate-300 hover:text-red-500 p-2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-50 hover:bg-red-50 rounded-full"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              {(!config.greetings || config.greetings.length === 0) && (
                <div className="col-span-2 text-center py-8 text-slate-400 border-2 border-dashed border-rose-200 rounded-2xl bg-white/30">
                  No greetings yet. Add one above!
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <button 
              onClick={() => setSelectedGreetingId(null)}
              className="flex items-center gap-2 text-rose-500 hover:text-rose-600 font-bold transition-colors"
            >
              <ArrowLeft size={18} /> Back to all greetings
            </button>

            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white/60 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-white/50 space-y-4">
                <h2 className="font-semibold text-lg border-b border-rose-100 pb-2 text-slate-800">Greeting Details</h2>
                <div>
                  <label className="block text-sm text-slate-600 mb-1 font-medium">Friend's Name / Identifier</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2 border border-rose-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-400 bg-white"
                    value={selectedGreeting?.name || ''}
                    onChange={e => updateSelectedGreeting({ name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1 font-medium">Friend's Password (to view)</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2 border border-rose-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-400 bg-white"
                    value={selectedGreeting?.password || ''}
                    onChange={e => updateSelectedGreeting({ password: e.target.value })}
                  />
                </div>
              </div>

              <div className="bg-white/60 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-white/50 space-y-4">
                <h2 className="font-semibold text-lg border-b border-rose-100 pb-2 flex items-center gap-2 text-slate-800">
                  <Music size={18} /> Background Music
                </h2>
                <div>
                  <label className="block text-sm text-slate-600 mb-1 font-medium">Music URL (MP3/WAV)</label>
                  <input 
                    type="url" 
                    placeholder="https://example.com/song.mp3"
                    className="w-full px-4 py-2 border border-rose-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-400 bg-white"
                    value={selectedGreeting?.musicUrl || ''}
                    onChange={e => updateSelectedGreeting({ musicUrl: e.target.value })}
                  />
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">Leave empty for no music. Note: Autoplay requires user interaction.</p>
                </div>
              </div>
            </div>

            <div className="bg-white/60 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-white/50 space-y-4">
              <h2 className="font-semibold text-lg border-b border-rose-100 pb-2 text-slate-800">Opening Message</h2>
              <textarea 
                rows={12}
                className="w-full px-4 py-3 border border-rose-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-400 bg-white font-serif leading-relaxed text-slate-700"
                value={selectedGreeting?.openingText || ''}
                onChange={e => updateSelectedGreeting({ openingText: e.target.value })}
              />
            </div>

            <div className="bg-white/60 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-white/50 space-y-6">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center border-b border-rose-100 pb-4 gap-4">
                <h2 className="font-semibold text-lg text-slate-800">Timeline Content</h2>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => addContent('text')} className="flex items-center gap-1 text-sm bg-white border border-rose-200 hover:bg-rose-50 px-4 py-2 rounded-full shadow-sm transition-colors text-slate-700 font-medium"><Type size={14}/> Text</button>
                  <button onClick={() => addContent('image')} className="flex items-center gap-1 text-sm bg-white border border-rose-200 hover:bg-rose-50 px-4 py-2 rounded-full shadow-sm transition-colors text-slate-700 font-medium"><ImageIcon size={14}/> Image</button>
                  <button onClick={() => addContent('video')} className="flex items-center gap-1 text-sm bg-white border border-rose-200 hover:bg-rose-50 px-4 py-2 rounded-full shadow-sm transition-colors text-slate-700 font-medium"><Film size={14}/> Video</button>
                  <button onClick={() => addContent('text-sequence')} className="flex items-center gap-1 text-sm bg-white border border-rose-200 hover:bg-rose-50 px-4 py-2 rounded-full shadow-sm transition-colors text-slate-700 font-medium"><Type size={14}/> Sequence</button>
                  <button onClick={() => addContent('checklist')} className="flex items-center gap-1 text-sm bg-white border border-rose-200 hover:bg-rose-50 px-4 py-2 rounded-full shadow-sm transition-colors text-slate-700 font-medium"><Check size={14}/> Checklist</button>
                </div>
              </div>

              <div className="space-y-4">
                {selectedGreeting?.contents.map((item, index) => (
                  <div key={item.id} className="flex flex-col sm:flex-row gap-4 items-start border border-rose-100 bg-white/50 p-4 md:p-6 rounded-2xl relative group shadow-sm">
                    <div className="hidden sm:block mt-2 text-slate-300 cursor-move">
                      <GripVertical size={20} />
                    </div>
                    <div className="flex-1 space-y-3 w-full">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold uppercase text-rose-500 tracking-wider bg-rose-100 px-3 py-1.5 rounded-full">
                          {item.type}
                        </span>
                        <button 
                          onClick={() => removeContent(item.id)}
                          className="text-red-400 hover:text-red-600 p-2 sm:opacity-0 group-hover:opacity-100 transition-opacity bg-red-50 hover:bg-red-100 rounded-full"
                          title="Remove item"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      
                      {item.type === 'video' && (
                        <input 
                          type="url" 
                          placeholder="Video URL (e.g. YouTube)"
                          className="w-full px-4 py-2 border border-rose-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-400 bg-white text-sm"
                          value={item.url || ''}
                          onChange={e => updateContent(item.id, 'url', e.target.value)}
                        />
                      )}

                      {item.type === 'image' && (
                        <div className="flex flex-col gap-2">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={e => handleImageUpload(item.id, e)}
                            className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-rose-50 file:text-rose-700 hover:file:bg-rose-100"
                          />
                          {item.url && <img src={item.url} alt="Preview" className="max-h-32 rounded-lg object-contain border border-rose-100" />}
                        </div>
                      )}
                      
                      <textarea 
                        rows={item.type === 'text' ? 4 : (item.type === 'text-sequence' || item.type === 'checklist') ? 6 : 2}
                        placeholder={
                          item.type === 'text' ? "Enter your text message here..." : 
                          item.type === 'text-sequence' ? "Enter texts, one per line..." :
                          item.type === 'checklist' ? "Enter checklist items, one per line..." :
                          "Caption (optional)"
                        }
                        className="w-full px-4 py-3 border border-rose-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-400 bg-white text-sm leading-relaxed"
                        value={item.content || ''}
                        onChange={e => updateContent(item.id, 'content', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
                
                {selectedGreeting?.contents.length === 0 && (
                  <div className="text-center py-12 text-slate-400 border-2 border-dashed border-rose-200 rounded-3xl bg-white/30">
                    No content items yet. Add a text, image, or video above.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
