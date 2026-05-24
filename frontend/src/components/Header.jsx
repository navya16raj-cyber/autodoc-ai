import React, { useState, useEffect } from 'react';
import { 
  Sun, 
  Moon, 
  Key, 
  CheckCircle, 
  AlertTriangle, 
  Activity,
  Cpu
} from 'lucide-react';

export default function Header({ 
  currentPage, 
  apiKey, 
  setApiKey, 
  stats = { generatedCount: 0 } 
}) {
  const [isLightMode, setIsLightMode] = useState(false);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [tempKey, setTempKey] = useState(apiKey);
  const [backendOnline, setBackendOnline] = useState(false);

  // Ping backend to check status
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const res = await fetch('http://localhost:5000/generate-docs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: '', repo_url: '' })
        });
        // We expect a 400 since inputs are empty, but it proves the server is up!
        if (res.status === 400 || res.status === 200) {
          setBackendOnline(true);
        } else {
          setBackendOnline(false);
        }
      } catch (_) {
        setBackendOnline(false);
      }
    };
    checkBackend();
    const interval = setInterval(checkBackend, 15000);
    return () => clearInterval(interval);
  }, []);

  const toggleTheme = () => {
    const body = document.body;
    if (body.classList.contains('light-mode')) {
      body.classList.remove('light-mode');
      setIsLightMode(false);
    } else {
      body.classList.add('light-mode');
      setIsLightMode(true);
    }
  };

  const handleSaveKey = () => {
    setApiKey(tempKey);
    localStorage.setItem('autodoc_gemini_key', tempKey);
    setShowKeyModal(false);
  };

  const pageTitles = {
    landing: 'AutoDoc AI Portal',
    dashboard: 'Dashboard Hub',
    generator: 'Documentation Generator',
    'pr-analyzer': 'Pull Request Scanner',
    deployment: 'Deploy Analyzer',
    about: 'About Engine Stack',
  };

  return (
    <header className="h-16 border-b border-gray-900/60 light-mode:border-gray-200 bg-gray-950/40 light-mode:bg-white/40 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-20">
      
      {/* Title / Breadcrumbs */}
      <div>
        <h2 className="text-lg font-bold font-display text-white light-mode:text-gray-900 tracking-tight flex items-center">
          {pageTitles[currentPage] || 'AutoDoc AI'}
          <span className="ml-2 px-1.5 py-0.5 rounded bg-gray-900 border border-gray-800 text-[10px] text-gray-500 font-mono light-mode:bg-gray-100 light-mode:border-gray-200">
            v1.0.0
          </span>
        </h2>
      </div>

      {/* Control Buttons & Dynamic Stats */}
      <div className="flex items-center space-x-4">
        
        {/* Dynamic Backend Engine Status */}
        <div className="hidden md:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-gray-900/40 light-mode:bg-gray-100/60 border border-gray-900/60 light-mode:border-gray-200/60 text-xs">
          <Activity className={`w-3.5 h-3.5 ${backendOnline ? 'text-emerald-500 animate-pulse' : 'text-amber-500'}`} />
          <span className="text-gray-500 font-medium">Engine:</span>
          <span className={backendOnline ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
            {backendOnline ? 'Online' : 'Mock-Only'}
          </span>
        </div>

        {/* Dynamic Gemini Status */}
        <div className="hidden md:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-gray-900/40 light-mode:bg-gray-100/60 border border-gray-900/60 light-mode:border-gray-200/60 text-xs">
          <Cpu className={`w-3.5 h-3.5 ${apiKey ? 'text-violet-400' : 'text-gray-500'}`} />
          <span className="text-gray-500 font-medium">AI Brain:</span>
          <span className={apiKey ? 'text-violet-400 font-bold' : 'text-gray-400 font-semibold'}>
            {apiKey ? 'Gemini 1.5' : 'Simulated'}
          </span>
        </div>

        {/* Global Docs Counter */}
        <div className="hidden sm:flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-violet-600/10 border border-violet-500/20 text-violet-400 text-xs font-bold font-mono">
          <span>DOCS: {stats.generatedCount}</span>
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl bg-gray-900/80 hover:bg-gray-800 border border-gray-800/80 text-gray-400 hover:text-white transition-all cursor-pointer light-mode:bg-white light-mode:hover:bg-gray-100 light-mode:border-gray-200 light-mode:text-gray-600"
          title="Toggle Light/Dark Theme"
        >
          {isLightMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>

        {/* API Key Configure Button */}
        <button
          onClick={() => {
            setTempKey(apiKey);
            setShowKeyModal(true);
          }}
          className={`
            flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-medium border cursor-pointer transition-all duration-200
            ${apiKey 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20' 
              : 'bg-violet-600/10 border-violet-500/30 text-violet-400 hover:bg-violet-500/20 glow-violet'
            }
          `}
        >
          <Key className="w-3.5 h-3.5" />
          <span>{apiKey ? 'Gemini Configured' : 'Configure Gemini'}</span>
        </button>
      </div>

      {/* API Key Configuration Modal Overlay */}
      {showKeyModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-gray-950/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-2xl animate-float light-mode:bg-white light-mode:border-gray-200">
            <div className="flex items-center justify-between mb-4 border-b border-gray-800/50 light-mode:border-gray-200 pb-3">
              <h3 className="text-base font-bold font-display text-white light-mode:text-gray-900 flex items-center space-x-2">
                <Key className="w-5 h-5 text-violet-500" />
                <span>Configure Gemini API Key</span>
              </h3>
              <button 
                onClick={() => setShowKeyModal(false)}
                className="text-gray-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>
            
            <p className="text-xs text-gray-400 light-mode:text-gray-500 leading-normal mb-4">
              Enter your Gemini API key to activate production AI technical writing features.
              Keys are stored strictly in local browser sandbox.
              If left blank, AutoDoc AI leverages rich, pre-loaded hackathon mock pipelines!
            </p>

            <div className="mb-4">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                Gemini API Key
              </label>
              <input
                type="password"
                placeholder="AIzaSy..."
                value={tempKey}
                onChange={(e) => setTempKey(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500 transition-colors light-mode:bg-gray-50 light-mode:border-gray-200 light-mode:text-gray-950"
              />
            </div>

            {/* Key Status Indicator inside modal */}
            {apiKey ? (
              <div className="flex items-center space-x-2 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs mb-4">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>Active API key loaded. Gemini models are online!</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs mb-4">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Using offline local sandbox model responses.</span>
              </div>
            )}

            <div className="flex space-x-3">
              <button
                onClick={handleSaveKey}
                className="flex-1 bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-700 hover:to-indigo-600 text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer shadow-lg shadow-violet-500/20"
              >
                Save Settings
              </button>
              <button
                onClick={() => {
                  setTempKey('');
                  setApiKey('');
                  localStorage.removeItem('autodoc_gemini_key');
                  setShowKeyModal(false);
                }}
                className="px-3 bg-gray-950 hover:bg-gray-900 border border-gray-800 text-gray-400 hover:text-white rounded-xl text-xs cursor-pointer light-mode:bg-gray-100 light-mode:hover:bg-gray-200 light-mode:border-gray-200 light-mode:text-gray-600"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
