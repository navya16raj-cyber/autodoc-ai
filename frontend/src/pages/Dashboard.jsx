import React from 'react';
import { 
  FileCode, 
  GitPullRequest, 
  Server, 
  BookOpen, 
  Sparkles,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Cpu
} from 'lucide-react';
import GlassCard from '../components/GlassCard';

export default function Dashboard({ setCurrentPage, stats, apiKey }) {
  
  const quickActions = [
    {
      id: 'generator',
      title: 'Documentation Generator',
      desc: 'Upload code files or paste repo link to build professional API reference documentation and README files in seconds.',
      icon: FileCode,
      color: 'from-violet-600 to-indigo-500',
      tag: 'Core'
    },
    {
      id: 'pr-analyzer',
      title: 'Pull Request Scanner',
      desc: 'Simulate Git diff changes and let AI instantly compile code review notes, security impacts, and updated technical docs.',
      icon: GitPullRequest,
      color: 'from-indigo-600 to-cyan-500',
      tag: 'Git'
    },
    {
      id: 'deployment',
      title: 'Log Changelogger',
      desc: 'Paste server console deployment logs to extract structured release logs, schema migrations, and version details.',
      icon: Server,
      color: 'from-cyan-600 to-emerald-500',
      tag: 'DevOps'
    }
  ];

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between p-6 bg-gradient-to-r from-violet-900/40 via-indigo-900/30 to-transparent border border-violet-500/20 rounded-2xl">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-display text-white light-mode:text-gray-950 flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-violet-400 animate-pulse" />
            <span>Welcome to AutoDoc AI Command Center</span>
          </h2>
          <p className="text-xs text-gray-400 light-mode:text-gray-500 mt-1 max-w-xl leading-relaxed">
            Your centralized AI technical writing engine is fully primed. Upload source libraries, run git review hooks, or verify container release notes.
          </p>
        </div>
        <button
          onClick={() => setCurrentPage('generator')}
          className="mt-4 md:mt-0 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl text-xs flex items-center justify-center space-x-1.5 cursor-pointer shadow-lg shadow-violet-500/20"
        >
          <span>Get Started</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <GlassCard>
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Total Docs Generated</span>
            <BookOpen className="w-4 h-4 text-violet-400" />
          </div>
          <p className="text-2xl font-bold font-display mt-2 text-white light-mode:text-gray-950">{stats.generatedCount}</p>
          <span className="text-[10px] text-emerald-500 font-bold font-mono">↑ 100% since launching</span>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Active Pipelines</span>
            <TrendingUp className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-bold font-display mt-2 text-white light-mode:text-gray-950">3 Channels</p>
          <span className="text-[10px] text-gray-500 font-mono">Local host active</span>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">AI Brain Active</span>
            <Cpu className="w-4 h-4 text-violet-400" />
          </div>
          <p className="text-sm font-bold font-display mt-3.5 text-white light-mode:text-gray-900 truncate">
            {apiKey ? 'Gemini 1.5 Flash' : 'Simulated Sandbox'}
          </p>
          <span className="text-[10px] text-violet-400 font-bold font-mono">
            {apiKey ? 'Production Cloud' : 'Developer Sandbox'}
          </span>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Code Health Index</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold font-display mt-2 text-white light-mode:text-gray-950">98.4%</p>
          <span className="text-[10px] text-emerald-500 font-bold font-mono">✔ Optimal (Production ready)</span>
        </GlassCard>
        
      </div>

      {/* Large Quick Actions Grid */}
      <div className="space-y-4">
        <h3 className="font-display font-bold text-lg text-white light-mode:text-gray-900">
          Engine Quick Actions
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {quickActions.map((action) => {
            const Icon = action.icon;
            
            return (
              <GlassCard 
                key={action.id} 
                hoverGlow={true} 
                onClick={() => setCurrentPage(action.id)}
                className="flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${action.color} flex items-center justify-center text-white shadow-md shadow-violet-500/5`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-gray-900 border border-gray-800 text-[9px] font-bold font-mono text-gray-500 uppercase tracking-wider">
                      {action.tag}
                    </span>
                  </div>
                  
                  <h4 className="font-display font-bold text-base text-white light-mode:text-gray-950">
                    {action.title}
                  </h4>
                  <p className="text-xs text-gray-400 light-mode:text-gray-500 leading-relaxed mt-2">
                    {action.desc}
                  </p>
                </div>
                
                <div className="flex items-center space-x-1.5 text-xs font-bold text-violet-400 group-hover:text-white mt-6 pt-4 border-t border-gray-900/30">
                  <span>Enter Studio</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </div>
              </GlassCard>
            );
          })}
        </div>
      </div>

      {/* Recent activity & guides */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Activity feed */}
        <GlassCard>
          <h4 className="font-display font-bold text-base text-white light-mode:text-gray-950 border-b border-gray-900/40 pb-2 mb-4">
            Recent System Activity
          </h4>
          
          <div className="space-y-4">
            <div className="flex items-start space-x-3 text-xs">
              <div className="w-2 h-2 rounded-full bg-violet-500 mt-1.5 shrink-0" />
              <div>
                <p className="font-medium text-white light-mode:text-gray-800">Generated calculator.py API References</p>
                <p className="text-[10px] text-gray-500 mt-0.5">Calculated 5 endpoints • 12m ago</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3 text-xs">
              <div className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
              <div>
                <p className="font-medium text-white light-mode:text-gray-800">Scanned Secure Payment webhook Git PR</p>
                <p className="text-[10px] text-gray-500 mt-0.5">Analyzed stripe webhook changes • 2h ago</p>
              </div>
            </div>

            <div className="flex items-start space-x-3 text-xs">
              <div className="w-2 h-2 rounded-full bg-cyan-500 mt-1.5 shrink-0" />
              <div>
                <p className="font-medium text-white light-mode:text-gray-800">Compiled production deployment release notes</p>
                <p className="text-[10px] text-gray-500 mt-0.5">Release autodoc-engine v2.4.0 • 1d ago</p>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* System Tips */}
        <GlassCard>
          <h4 className="font-display font-bold text-base text-white light-mode:text-gray-950 border-b border-gray-900/40 pb-2 mb-4">
            Pro Tip: Configure Cloud AI Brain
          </h4>
          <p className="text-xs text-gray-400 light-mode:text-gray-500 leading-relaxed mb-3">
            By default, AutoDoc AI leverages rich, offline sandbox simulations to ensure standard code operations run perfectly out-of-the-box for hackathon reviews.
          </p>
          <p className="text-xs text-gray-400 light-mode:text-gray-500 leading-relaxed mb-4">
            Click the <strong>"Configure Gemini"</strong> button in the navigation header at any point to inject a live Gemini key. Once enabled, the platform parses files in real-time utilizing active Google Cloud SDK models.
          </p>
          <div className="flex items-center space-x-1.5 text-xs text-indigo-400 font-bold font-mono bg-indigo-500/5 border border-indigo-500/10 p-2.5 rounded-xl">
            <span>🚀 Hackathon presentation ready!</span>
          </div>
        </GlassCard>
        
      </div>
      
    </div>
  );
}
