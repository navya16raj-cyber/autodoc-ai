import React from 'react';
import { 
  Home, 
  FileCode, 
  GitPullRequest, 
  Server, 
  Info, 
  Terminal, 
  BookOpen, 
  ChevronsLeft,
  ChevronsRight
} from 'lucide-react';

export default function Sidebar({ currentPage, setCurrentPage, isOpen, setIsOpen }) {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: Home, label: 'Main Overview' },
    { id: 'generator', name: 'Doc Generator', icon: FileCode, label: 'Source to README/API' },
    { id: 'pr-analyzer', name: 'PR Analyzer', icon: GitPullRequest, label: 'Git Diff Scanner' },
    { id: 'deployment', name: 'Deploy Analyzer', icon: Server, label: 'Log Changelogger' },
    { id: 'about', name: 'About Project', icon: Info, label: 'Tech Stack & Architecture' },
  ];

  return (
    <aside
      className={`
        fixed top-0 left-0 z-30 h-screen 
        border-r transition-all duration-300 ease-in-out
        ${isOpen ? 'w-64' : 'w-20'} 
        bg-gray-950/85 border-gray-900 backdrop-blur-md flex flex-col justify-between
        light-mode:bg-white/85 light-mode:border-gray-200
      `}
    >
      {/* Sidebar Header / Logo */}
      <div>
        <div className="flex items-center justify-between p-4 border-b border-gray-900/60 light-mode:border-gray-100 h-16">
          <div className="flex items-center space-x-3 overflow-hidden cursor-pointer" onClick={() => setCurrentPage('landing')}>
            <div className="w-9 h-9 min-w-[36px] bg-gradient-to-tr from-violet-600 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/20">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            {isOpen && (
              <span className="font-display font-bold text-lg tracking-tight bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent light-mode:from-gray-950 light-mode:to-gray-700">
                AutoDoc <span className="text-violet-400">AI</span>
              </span>
            )}
          </div>
          
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="p-1.5 rounded-lg hover:bg-gray-900 text-gray-400 hover:text-white transition-colors cursor-pointer light-mode:hover:bg-gray-100 light-mode:text-gray-600"
          >
            {isOpen ? <ChevronsLeft className="w-4 h-4" /> : <ChevronsRight className="w-4 h-4" />}
          </button>
        </div>

        {/* Sidebar Nav Items */}
        <nav className="p-3 space-y-1.5 mt-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className={`
                  w-full flex items-center p-3 rounded-xl transition-all duration-200 group text-left cursor-pointer
                  ${isActive 
                    ? 'bg-gradient-to-r from-violet-600/20 to-indigo-500/10 border border-violet-500/30 text-white font-medium shadow-md shadow-violet-500/5' 
                    : 'text-gray-400 hover:text-gray-100 hover:bg-gray-900/40 border border-transparent light-mode:text-gray-600 light-mode:hover:text-gray-900 light-mode:hover:bg-gray-100/50'
                  }
                `}
              >
                <Icon className={`w-5 h-5 min-w-[20px] transition-transform duration-200 group-hover:scale-105 ${isActive ? 'text-violet-400' : 'text-gray-400 light-mode:text-gray-600'}`} />
                {isOpen && (
                  <div className="ml-3.5 overflow-hidden">
                    <p className={`text-sm ${isActive ? 'text-white light-mode:text-gray-950' : 'text-gray-300 light-mode:text-gray-700'}`}>{item.name}</p>
                    <p className="text-[10px] text-gray-500 font-light truncate mt-0.5">{item.label}</p>
                  </div>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer */}
      <div className="p-3 border-t border-gray-900/60 light-mode:border-gray-100">
        {isOpen ? (
          <div className="bg-gray-900/50 light-mode:bg-gray-100/60 p-3 rounded-xl border border-gray-900/30 light-mode:border-gray-200/50">
            <div className="flex items-center space-x-2 text-xs text-violet-400 font-bold mb-1 font-mono">
              <Terminal className="w-3.5 h-3.5 animate-pulse" />
              <span>HACKATHON MVP</span>
            </div>
            <p className="text-[10px] text-gray-500 leading-normal">
              Built for showcase presentation. Gemini 1.5 Flash activated.
            </p>
          </div>
        ) : (
          <div className="flex justify-center py-2 text-violet-400">
            <Terminal className="w-5 h-5 animate-pulse" />
          </div>
        )}
      </div>
    </aside>
  );
}
