import React from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowRight, 
  Cpu, 
  Terminal, 
  FileCode2, 
  GitBranch, 
  Layers, 
  Award, 
  BookOpen, 
  Sparkles 
} from 'lucide-react';
import GlassCard from '../components/GlassCard';

export default function LandingPage({ setCurrentPage }) {
  
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5, ease: "easeOut" } }
  };

  return (
    <div className="relative min-h-[calc(100vh-64px)] w-full overflow-hidden flex flex-col items-center">
      
      {/* Background Glowing Blurs */}
      <div className="absolute top-10 left-10 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[100px] animate-pulse-slow"></div>
      <div className="absolute bottom-10 right-10 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[100px] animate-pulse-slow" style={{ animationDelay: '3s' }}></div>

      {/* Hero Section */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-5xl mx-auto px-6 pt-16 pb-12 flex flex-col items-center text-center relative z-10"
      >
        {/* Banner Badge */}
        <motion.div 
          variants={itemVariants}
          className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-400 text-xs font-bold font-mono mb-8"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Intelligent Auto-Updating Documentation Platform</span>
        </motion.div>

        {/* Hero Title */}
        <motion.h1 
          variants={itemVariants}
          className="text-4xl sm:text-6xl font-extrabold font-display leading-[1.1] text-white light-mode:text-gray-950 tracking-tight max-w-4xl"
        >
          Documentation That <br />
          <span className="bg-gradient-to-r from-violet-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
            Writes & Updates Itself
          </span>
        </motion.h1>

        {/* Hero Description */}
        <motion.p 
          variants={itemVariants}
          className="mt-6 text-base sm:text-lg text-gray-400 light-mode:text-gray-600 max-w-2xl leading-relaxed font-sans"
        >
          Bridge the gap between raw source code and developer onboarding. 
          AutoDoc AI scans repos, parses Git commits, reviews pull requests, and indexes deployment logs to keep technical documentation 100% current.
        </motion.p>

        {/* Hero CTAs */}
        <motion.div 
          variants={itemVariants}
          className="mt-8 flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 justify-center w-full"
        >
          <button
            onClick={() => setCurrentPage('dashboard')}
            className="group flex items-center justify-center space-x-2 bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-700 hover:to-indigo-600 text-white font-bold px-8 py-3.5 rounded-2xl text-sm transition-all duration-200 shadow-xl shadow-violet-500/20 cursor-pointer glow-violet"
          >
            <span>Launch Dashboard</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
          
          <button
            onClick={() => setCurrentPage('about')}
            className="flex items-center justify-center space-x-2 bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-gray-700 text-gray-300 hover:text-white px-8 py-3.5 rounded-2xl text-sm transition-all cursor-pointer light-mode:bg-white light-mode:hover:bg-gray-100 light-mode:border-gray-200 light-mode:text-gray-600"
          >
            <span>Learn Architecture</span>
          </button>
        </motion.div>
      </motion.div>

      {/* Floating UI Mockup Dashboard Display */}
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.8 }}
        className="w-full max-w-4xl px-6 mb-16 relative z-10"
      >
        <div className="glass-panel rounded-2xl border border-gray-800/80 p-3 shadow-2xl relative">
          <div className="flex items-center space-x-2 px-3 pb-3 border-b border-gray-900/60 light-mode:border-gray-100">
            <div className="w-3 h-3 rounded-full bg-rose-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
            <span className="text-[10px] text-gray-500 font-mono pl-4 uppercase tracking-widest">AutoDoc Engine Mockup</span>
          </div>
          <div className="grid grid-cols-3 gap-3 p-3">
            {/* Mock left block */}
            <div className="bg-gray-950/40 light-mode:bg-gray-50 rounded-xl p-3 border border-gray-900/30 light-mode:border-gray-100">
              <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-2 font-mono">Upload Source</p>
              <div className="h-28 border border-dashed border-gray-800 rounded-lg flex flex-col items-center justify-center text-[10px] text-gray-500">
                <FileCode2 className="w-6 h-6 text-violet-400 mb-1.5" />
                <span>Drag files here</span>
              </div>
            </div>
            {/* Mock center block */}
            <div className="col-span-2 bg-gray-950/60 light-mode:bg-gray-50 rounded-xl p-3 border border-gray-900/30 light-mode:border-gray-100 font-mono text-[10px] text-gray-400 space-y-1.5">
              <p className="text-violet-400 font-semibold">★ AutoDoc AI Analysis Completed:</p>
              <div className="text-gray-500">// Generated README.md</div>
              <div className="text-emerald-400">✔ 4 functions indexed in calculator.py</div>
              <div className="text-emerald-400">✔ 2 secure API methods documented</div>
              <div className="text-emerald-400">✔ Architecture diagrams drawn</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Highlights Grid */}
      <div className="max-w-5xl mx-auto px-6 pb-20 w-full relative z-10">
        <h3 className="text-center font-display font-bold text-xl mb-12 text-white light-mode:text-gray-900">
          Supercharge Developer Workflows
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <GlassCard hoverGlow={true}>
            <div className="w-10 h-10 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-4">
              <FileCode2 className="w-5 h-5" />
            </div>
            <h4 className="font-display font-bold text-base text-white light-mode:text-gray-900">Code Analyst</h4>
            <p className="text-xs text-gray-400 light-mode:text-gray-500 leading-relaxed mt-2">
              Instantly generate function docs, parameters maps, exceptions lists, and custom setup guides from uploaded Python, JS, or Java files.
            </p>
          </GlassCard>

          <GlassCard hoverGlow={true}>
            <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4">
              <GitBranch className="w-5 h-5" />
            </div>
            <h4 className="font-display font-bold text-base text-white light-mode:text-gray-900">PR Diff Reviewer</h4>
            <p className="text-xs text-gray-400 light-mode:text-gray-500 leading-relaxed mt-2">
              Inject code diffs and watch our AI scan security risks, map breaking changes, and rewrite documentation on the fly to match new logic.
            </p>
          </GlassCard>

          <GlassCard hoverGlow={true}>
            <div className="w-10 h-10 rounded-xl bg-cyan-600/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-4">
              <Layers className="w-5 h-5" />
            </div>
            <h4 className="font-display font-bold text-base text-white light-mode:text-gray-900">Deploy Summarizer</h4>
            <p className="text-xs text-gray-400 light-mode:text-gray-500 leading-relaxed mt-2">
              Feed in messy stdout console logs or helm deployment scripts and receive structured versioned release notes, database index details, and dependency maps.
            </p>
          </GlassCard>
        </div>
      </div>
      
    </div>
  );
}
