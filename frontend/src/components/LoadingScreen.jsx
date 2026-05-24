import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Terminal, RefreshCw, Compass } from 'lucide-react';

const LOADING_STEPS = [
  "Reading codebase inputs...",
  "Constructing Abstract Syntax Tree...",
  "Analyzing functional control flows...",
  "Tracing package imports and models...",
  "Querying Gemini 1.5 Flash brain...",
  "Formatting technical API markdown layers...",
  "Drafting setup instructions...",
  "Assembling documentation system..."
];

export default function LoadingScreen({ visible, message = "AutoDoc AI is reading your code" }) {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (!visible) {
      setCurrentStep(0);
      return;
    }
    
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < LOADING_STEPS.length - 1 ? prev + 1 : prev));
    }, 1800);

    return () => clearInterval(interval);
  }, [visible]);

  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-950/95 backdrop-blur-md"
      >
        {/* Animated Background Gradients */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }}></div>

        {/* Brain Visual Centerpiece */}
        <div className="relative mb-8 flex items-center justify-center">
          {/* Outer Ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 12, ease: "linear" }}
            className="absolute w-40 h-40 border border-violet-500/20 border-dashed rounded-full"
          />
          {/* Middle Glowing Ring */}
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
            className="absolute w-32 h-32 border-2 border-indigo-500/30 border-t-transparent border-b-transparent rounded-full"
          />
          {/* Inner Glowing Orb */}
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className="relative z-10 w-20 h-20 bg-gradient-to-tr from-violet-600 to-indigo-500 rounded-full flex items-center justify-center shadow-lg shadow-violet-500/40 glow-violet"
          >
            <Cpu className="w-9 h-9 text-white animate-pulse" />
          </motion.div>
        </div>

        {/* Loading text headings */}
        <motion.h3 
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-2xl font-bold tracking-tight text-white mb-2 font-display text-center"
        >
          {message}
        </motion.h3>
        
        {/* Progress Bar */}
        <div className="w-80 h-1.5 bg-gray-800 rounded-full overflow-hidden mb-6 relative">
          <motion.div 
            initial={{ width: "0%" }}
            animate={{ width: `${((currentStep + 1) / LOADING_STEPS.length) * 100}%` }}
            transition={{ duration: 0.8 }}
            className="h-full bg-gradient-to-r from-violet-500 to-indigo-500"
          />
        </div>

        {/* Live console operations */}
        <div className="w-full max-w-md bg-gray-900/60 border border-gray-800 rounded-xl p-4 font-mono text-sm text-gray-400 shadow-2xl">
          <div className="flex items-center space-x-2 border-b border-gray-800/60 pb-2 mb-3">
            <Terminal className="w-4 h-4 text-violet-400" />
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">AI Synthesis Log</span>
          </div>
          
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {LOADING_STEPS.slice(0, currentStep + 1).map((step, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center space-x-2 text-xs"
              >
                {idx === currentStep ? (
                  <RefreshCw className="w-3.5 h-3.5 text-violet-400 animate-spin" />
                ) : (
                  <span className="text-emerald-500 font-bold">✓</span>
                )}
                <span className={idx === currentStep ? "text-violet-300 font-medium" : "text-gray-500"}>
                  {step}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
