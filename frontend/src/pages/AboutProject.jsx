import React from 'react';
import { 
  Info, 
  Layers, 
  Cpu, 
  ArrowRight, 
  Terminal, 
  Award,
  Users
} from 'lucide-react';
import GlassCard from '../components/GlassCard';

export default function AboutProject() {
  
  const techStack = [
    { name: "React + Vite", desc: "Sleek frontend modular framework executing responsive virtual DOM bindings.", icon: "⚡" },
    { name: "Tailwind CSS v4", desc: "Streamlined utility engine and styling sheets utilizing CSS @import rules.", icon: "🎨" },
    { name: "Framer Motion", desc: "Fluid component layout transitions and loading screens animations.", icon: "🎬" },
    { name: "Python Flask", desc: "High-performance micro API backend linking server hooks and endpoints.", icon: "🐍" },
    { name: "Gemini 1.5 Flash", desc: "Next-gen Google AI model generating technical reviews and documentation.", icon: "🧠" },
    { name: "ReportLab PDF", desc: "Dynamically compiles markdown trees into styled binary PDF document exports.", icon: "📄" }
  ];

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      
      {/* Overview Intro */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-center">
        <div className="md:col-span-3 space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-violet-600/10 border border-violet-500/20 text-violet-400 text-xs font-bold font-mono">
            <Award className="w-3.5 h-3.5" />
            <span>Hackathon MVP Showcase</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-white light-mode:text-gray-950 tracking-tight">
            The Story Behind AutoDoc AI
          </h2>
          <p className="text-xs text-gray-400 light-mode:text-gray-600 leading-relaxed font-sans">
            In modern rapid development, engineering teams face significant documentation debt. 
            Code evolves through quick commits, hotfixes, and deployment integrations while documentation remains stagnant, leading to onboarding confusion and outdated APIs.
          </p>
          <p className="text-xs text-gray-400 light-mode:text-gray-600 leading-relaxed font-sans">
            AutoDoc AI was designed to solve this by acting as a silent, intelligent technical writer agent that monitors source files, analyzes git commits, and parses deployment logs to produce beautifully compiled developer documentation automatically.
          </p>
        </div>
        
        <div className="md:col-span-2">
          <GlassCard className="flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-violet-950/20 to-transparent border border-violet-500/15">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center text-white mb-3 shadow-lg shadow-violet-500/25">
              <Users className="w-6 h-6" />
            </div>
            <h4 className="font-display font-bold text-sm text-white light-mode:text-gray-950">Team & Hackathon</h4>
            <p className="text-[10px] text-gray-500 mt-1 max-w-xs">
              Developed as a premium startup portfolio MVP, merging deep code analytics with next-generation aesthetics.
            </p>
            <div className="text-[9px] text-violet-400 font-mono font-bold mt-4 bg-violet-600/10 border border-violet-500/20 px-3 py-1 rounded-full">
              ★ AutoDoc AI Core Stack
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Modern CSS/SVG Architecture Diagram Section */}
      <div className="space-y-4">
        <h3 className="font-display font-bold text-lg text-white light-mode:text-gray-900 flex items-center space-x-2">
          <Layers className="w-5 h-5 text-indigo-400" />
          <span>System Architecture Flow</span>
        </h3>
        
        <GlassCard className="p-6">
          <p className="text-xs text-gray-400 light-mode:text-gray-500 leading-normal mb-6 text-center max-w-2xl mx-auto">
            The platform follows a clear three-tier design. Inputs from files, repositories, or console stdout are securely dispatched to the Flask backend, processed by the Gemini AI models, and structured into responsive components or dynamic PDF print engines.
          </p>
          
          {/* Beautiful SVG diagram */}
          <div className="w-full flex justify-center py-4 bg-gray-950/40 rounded-2xl border border-gray-900/60 p-4">
            <svg viewBox="0 0 800 240" className="w-full max-w-3xl h-auto" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="violetGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#6366f1" />
                </linearGradient>
                <linearGradient id="indigoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4f46e5" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
                <linearGradient id="cyanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0891b2" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>

              {/* Grid backgrounds */}
              <rect width="800" height="240" rx="16" fill="transparent" />

              {/* Nodes */}
              {/* INPUT TIER */}
              <rect x="20" y="40" width="160" height="160" rx="12" fill="rgba(17, 24, 39, 0.8)" stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" />
              <text x="100" y="65" fill="#9ca3af" fontSize="10" fontFamily="sans-serif" fontWeight="bold" textAnchor="middle">INPUT CHANNELS</text>
              <rect x="35" y="85" width="130" height="25" rx="6" fill="#1f2937" />
              <text x="100" y="101" fill="#fff" fontSize="9" fontFamily="monospace" textAnchor="middle">📂 Code Files (.py, .js)</text>
              <rect x="35" y="120" width="130" height="25" rx="6" fill="#1f2937" />
              <text x="100" y="136" fill="#fff" fontSize="9" fontFamily="monospace" textAnchor="middle">🐙 Git Diff Files</text>
              <rect x="35" y="155" width="130" height="25" rx="6" fill="#1f2937" />
              <text x="100" y="171" fill="#fff" fontSize="9" fontFamily="monospace" textAnchor="middle">🖥 Deployment Logs</text>

              {/* Connecting line 1 */}
              <path d="M 180 120 L 290 120" stroke="url(#violetGrad)" strokeWidth="2.5" fill="none" strokeDasharray="5 3" />
              <polygon points="290,120 282,115 282,125" fill="#8b5cf6" />

              {/* BACKEND API CORE */}
              <rect x="300" y="40" width="180" height="160" rx="12" fill="url(#violetGrad)" stroke="#c084fc" strokeWidth="1" shadow="5" />
              <text x="390" y="70" fill="#fff" fontSize="11" fontFamily="sans-serif" fontWeight="bold" textAnchor="middle">FLASK BACKEND ENGINE</text>
              <rect x="320" y="90" width="140" height="30" rx="8" fill="rgba(0,0,0,0.3)" />
              <text x="390" y="109" fill="#e9d5ff" fontSize="9" fontFamily="monospace" fontWeight="bold" textAnchor="middle">/generate-docs</text>
              <rect x="320" y="130" width="140" height="30" rx="8" fill="rgba(0,0,0,0.3)" />
              <text x="390" y="149" fill="#e9d5ff" fontSize="9" fontFamily="monospace" fontWeight="bold" textAnchor="middle">/analyze-pr</text>
              <text x="390" y="185" fill="#fff" fontSize="8" fontFamily="sans-serif" textAnchor="middle">Linked to Gemini SDK</text>

              {/* Connecting line 2 */}
              <path d="M 480 120 L 590 120" stroke="url(#indigoGrad)" strokeWidth="2.5" fill="none" strokeDasharray="5 3" />
              <polygon points="590,120 582,115 582,125" fill="#4f46e5" />

              {/* OUTPUT TIER */}
              <rect x="600" y="40" width="180" height="160" rx="12" fill="rgba(17, 24, 39, 0.8)" stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" />
              <text x="690" y="65" fill="#9ca3af" fontSize="10" fontFamily="sans-serif" fontWeight="bold" textAnchor="middle">DASHBOARD GRAPHICS</text>
              <rect x="615" y="85" width="150" height="25" rx="6" fill="#1f2937" />
              <text x="690" y="101" fill="#fff" fontSize="9" fontFamily="monospace" textAnchor="middle">📝 README & APIs Tab</text>
              <rect x="615" y="120" width="150" height="25" rx="6" fill="#1f2937" />
              <text x="690" y="136" fill="#fff" fontSize="9" fontFamily="monospace" textAnchor="middle">🛡 Security Alerts log</text>
              <rect x="615" y="155" width="150" height="25" rx="6" fill="#1f2937" />
              <text x="690" y="171" fill="#fff" fontSize="9" fontFamily="monospace" textAnchor="middle">📄 Custom PDF Exporter</text>
            </svg>
          </div>
        </GlassCard>
      </div>

      {/* Tech Stack Details */}
      <div className="space-y-4">
        <h3 className="font-display font-bold text-lg text-white light-mode:text-gray-900 flex items-center space-x-2">
          <Cpu className="w-5 h-5 text-violet-400" />
          <span>Core Technology Stack</span>
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {techStack.map((tech) => (
            <GlassCard key={tech.name} hoverGlow={true}>
              <div className="flex items-center space-x-3 mb-2">
                <span className="text-xl">{tech.icon}</span>
                <h4 className="font-display font-bold text-sm text-white light-mode:text-gray-950">{tech.name}</h4>
              </div>
              <p className="text-[11px] text-gray-500 leading-normal">{tech.desc}</p>
            </GlassCard>
          ))}
        </div>
      </div>
      
    </div>
  );
}
