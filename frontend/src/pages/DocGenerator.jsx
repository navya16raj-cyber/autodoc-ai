import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FileCode, 
  Sparkles, 
  Copy, 
  Check, 
  FileDown, 
  UploadCloud, 
  BookOpen, 
  Code,
  Layers,
  Settings,
  HelpCircle
} from 'lucide-react';

const GithubIcon = (props) => (
  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
);

import GlassCard from '../components/GlassCard';
import LoadingScreen from '../components/LoadingScreen';
import { generateDocs, exportPdf } from '../api';

// Pre-loaded high-fidelity sample code contents matching samples.py
const SAMPLE_CODES = {
  python: {
    name: 'calculator.py (Python)',
    lang: 'python',
    code: `import math

class ScientificCalculator:
    \"\"\"
    A powerful calculator class providing basic and advanced scientific mathematical operations.
    Supports addition, subtraction, multiplication, division, powers, roots, and trigonometry.
    \"\"\"
    
    def __init__(self, precision: int = 4):
        self.precision = precision
        self.history = []

    def add(self, a: float, b: float) -> float:
        res = round(a + b, self.precision)
        self.history.append(f"add({a}, {b}) = {res}")
        return res

    def divide(self, a: float, b: float) -> float:
        if b == 0:
            raise ValueError("Division by zero is not allowed.")
        res = round(a / b, self.precision)
        self.history.append(f"divide({a}, {b}) = {res}")
        return res

    def calculate_circle_area(self, radius: float) -> float:
        if radius < 0:
            raise ValueError("Radius cannot be negative.")
        res = round(math.pi * (radius ** 2), self.precision)
        self.history.append(f"circle_area({radius}) = {res}")
        return res`
  },
  javascript: {
    name: 'authService.js (JavaScript)',
    lang: 'javascript',
    code: `import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export class AuthService {
  constructor(secretKey, tokenExpiry = '1h') {
    this.secretKey = secretKey;
    this.tokenExpiry = tokenExpiry;
  }

  async hashPassword(password) {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  async loginUser(user, password) {
    const isMatched = await bcrypt.compare(password, user.passwordHash);
    if (!isMatched) {
      return null;
    }
    
    return jwt.sign(
      { userId: user.id, email: user.email },
      this.secretKey,
      { expiresIn: this.tokenExpiry }
    );
  }

  verifyToken(authHeader) {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    const token = authHeader.split(' ')[1];
    try {
      return jwt.verify(token, this.secretKey);
    } catch (err) {
      return null;
    }
  }
}`
  },
  java: {
    name: 'FileUploadController.java (Java)',
    lang: 'java',
    code: `package com.autodoc.api.controllers;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.*;

@RestController
@RequestMapping("/api/v1/files")
public class FileUploadController {

    private final Path rootLocation = Paths.get("uploads-dir");

    @PostMapping("/upload")
    public ResponseEntity<String> handleFileUpload(@RequestParam("file") MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body("Uploaded file is empty.");
            }
            
            String filename = file.getOriginalFilename();
            if (filename == null || (!filename.endsWith(".py") && !filename.endsWith(".js"))) {
                return ResponseEntity.badRequest().body("Unsupported extension.");
            }

            Files.createDirectories(rootLocation);
            Files.copy(file.getInputStream(), this.rootLocation.resolve(filename));
            
            return ResponseEntity.ok("File uploaded successfully!");
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }
}`
  }
};

export default function DocGenerator({ apiKey, onDocGenerated }) {
  const [codeContent, setCodeContent] = useState(SAMPLE_CODES.python.code);
  const [repoUrl, setRepoUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [currentTab, setCurrentTab] = useState('readme'); // readme, functions, api, architecture, setup, full
  
  // Doc output states
  const [docs, setDocs] = useState(null);

  // Drag and drop states
  const [isDragActive, setIsDragActive] = useState(false);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    readCodeFile(file);
  };

  const readCodeFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setCodeContent(e.target.result);
      setRepoUrl(''); // Reset repo url if uploading file
      showToast(`Loaded file: ${file.name}`);
    };
    reader.readAsText(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      readCodeFile(e.dataTransfer.files[0]);
    }
  };

  const handleLoadSample = (key) => {
    setCodeContent(SAMPLE_CODES[key].code);
    setRepoUrl('');
    showToast(`Loaded sample: ${SAMPLE_CODES[key].name}`);
  };

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const result = await generateDocs(codeContent, repoUrl, apiKey);
      setDocs(result);
      if (onDocGenerated) onDocGenerated();
      
      // Try to trigger confetti effect for hackathon visual appeal!
      try {
        const confetti = (await import('canvas-confetti')).default;
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (_) {}
      
      showToast("Technical Documentation Generated Successfully!");
    } catch (err) {
      showToast(`Generation failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyToClipboard = () => {
    if (!docs) return;
    const activeText = docs[currentTab] || docs.full_docs;
    navigator.clipboard.writeText(activeText);
    setCopied(true);
    showToast("Copied to Clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportPDF = async () => {
    if (!docs) return;
    showToast("Compiling technical report to PDF...");
    const activeText = docs[currentTab] || docs.full_docs;
    const filename = `autodoc_${currentTab}.pdf`;
    await exportPdf(activeText, filename);
    showToast("PDF Export Complete!");
  };

  const tabs = [
    { id: 'readme', name: 'README.md', icon: BookOpen },
    { id: 'functions', name: 'Method API', icon: Code },
    { id: 'api', name: 'HTTP Enpoints', icon: Settings },
    { id: 'architecture', name: 'Architecture', icon: Layers },
    { id: 'setup', name: 'Setup Guide', icon: HelpCircle },
    { id: 'full_docs', name: 'Aggregated Docs', icon: FileCode }
  ];

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      
      {/* Toast Notification Popup */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-gray-900 border border-gray-800 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-2 animate-float light-mode:bg-white light-mode:border-gray-200 light-mode:text-gray-950">
          <div className="w-2 h-2 rounded-full bg-violet-500 animate-ping"></div>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Loading Overlay */}
      <LoadingScreen visible={loading} message="AutoDoc Technical Analyzer Running..." />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Left Side: Setup & Input Panel */}
        <div className="lg:col-span-2 space-y-6">
          <GlassCard>
            <h3 className="font-display font-bold text-sm text-white light-mode:text-gray-950 mb-4 flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-violet-400" />
              <span>Input Source Code</span>
            </h3>

            {/* Quick Presets Selection */}
            <div className="mb-4">
              <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono block mb-2">
                Quick Hackathon Presets:
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleLoadSample('python')}
                  className="px-2.5 py-1.5 rounded-lg bg-gray-900/60 hover:bg-gray-900 border border-gray-800 text-[10px] text-gray-400 hover:text-white cursor-pointer light-mode:bg-gray-100 light-mode:hover:bg-gray-200 light-mode:border-gray-200 light-mode:text-gray-600"
                >
                  🐍 Python Calculator
                </button>
                <button
                  onClick={() => handleLoadSample('javascript')}
                  className="px-2.5 py-1.5 rounded-lg bg-gray-900/60 hover:bg-gray-900 border border-gray-800 text-[10px] text-gray-400 hover:text-white cursor-pointer light-mode:bg-gray-100 light-mode:hover:bg-gray-200 light-mode:border-gray-200 light-mode:text-gray-600"
                >
                  ⚡ JS Auth Service
                </button>
                <button
                  onClick={() => handleLoadSample('java')}
                  className="px-2.5 py-1.5 rounded-lg bg-gray-900/60 hover:bg-gray-900 border border-gray-800 text-[10px] text-gray-400 hover:text-white cursor-pointer light-mode:bg-gray-100 light-mode:hover:bg-gray-200 light-mode:border-gray-200 light-mode:text-gray-600"
                >
                  ☕ Java File Uploader
                </button>
              </div>
            </div>

            {/* Repository link paste area */}
            <div className="mb-4 relative">
              <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono block mb-2">
                Or Paste Repository Link:
              </span>
              <div className="relative">
                <input
                  type="text"
                  placeholder="https://github.com/username/project"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500 light-mode:bg-gray-50 light-mode:border-gray-200 light-mode:text-gray-950"
                />
                <GithubIcon className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
              </div>
            </div>

            {/* Drag and Drop File Upload Area */}
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`
                h-28 border border-dashed rounded-xl flex flex-col items-center justify-center text-center p-4 transition-all duration-200 relative mb-4
                ${isDragActive 
                  ? 'border-violet-500 bg-violet-600/5' 
                  : 'border-gray-800 bg-gray-950/20 light-mode:border-gray-200 light-mode:bg-gray-50/50'
                }
              `}
            >
              <input
                type="file"
                accept=".py,.js,.java,.txt"
                onChange={handleFileUpload}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <UploadCloud className="w-7 h-7 text-violet-400 mb-1 animate-float" />
              <p className="text-[10px] text-gray-400 font-medium">Drag code file here or click to browse</p>
              <p className="text-[9px] text-gray-500 mt-0.5">Supports Python, JavaScript, Java</p>
            </div>

            {/* Code Mirror Text Editor Area */}
            <div>
              <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono block mb-2">
                Active Source Code Buffer:
              </span>
              <textarea
                value={codeContent}
                onChange={(e) => setCodeContent(e.target.value)}
                className="w-full h-48 bg-gray-950 border border-gray-800 rounded-xl p-3 font-mono text-[10px] leading-relaxed text-gray-300 focus:outline-none focus:border-violet-500 light-mode:bg-gray-50 light-mode:border-gray-200 light-mode:text-gray-950"
              />
            </div>

            <button
              onClick={handleGenerate}
              className="w-full mt-4 flex items-center justify-center space-x-2 bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-700 hover:to-indigo-600 text-white font-bold py-2.5 rounded-xl text-xs transition-all shadow-lg shadow-violet-500/20 cursor-pointer glow-violet"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generate Technical Docs</span>
            </button>
          </GlassCard>
        </div>

        {/* Right Side: Glowing AI Output Panel */}
        <div className="lg:col-span-3">
          <div className="glass-panel rounded-2xl p-4 border border-gray-800/80 shadow-2xl min-h-[500px] flex flex-col justify-between">
            <div>
              {/* Tab navigation headers */}
              <div className="flex items-center space-x-1.5 overflow-x-auto pb-3 border-b border-gray-900/60 light-mode:border-gray-100">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = currentTab === tab.id;
                  
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setCurrentTab(tab.id)}
                      className={`
                        flex items-center space-x-1 px-3 py-1.5 rounded-lg text-[10px] font-bold font-mono transition-all shrink-0 cursor-pointer
                        ${isActive 
                          ? 'bg-violet-600/10 border border-violet-500/30 text-violet-400' 
                          : 'text-gray-500 hover:text-gray-300 light-mode:text-gray-500 light-mode:hover:text-gray-800'
                        }
                      `}
                    >
                      <Icon className="w-3 h-3" />
                      <span>{tab.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Core Output Panel */}
              <div className="mt-4 prose prose-invert max-w-none text-xs max-h-[380px] overflow-y-auto leading-relaxed">
                {docs ? (
                  <div className="p-2 font-sans space-y-4">
                    {/* Mock notification status */}
                    {docs.is_mock && (
                      <div className="flex items-center space-x-2 px-3 py-2 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[10px] text-amber-400 font-mono mb-4">
                        <span>Offline Mock Synthesis. Configure API Key to run real-time files!</span>
                      </div>
                    )}
                    
                    {/* Render active markdown parsed content */}
                    <div className="text-gray-300 light-mode:text-gray-700 whitespace-pre-wrap font-mono bg-gray-950/30 light-mode:bg-gray-100/50 p-4 rounded-xl border border-gray-900/40 light-mode:border-gray-200/50">
                      {docs[currentTab] || docs.full_docs}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-28 text-center space-y-4">
                    <div className="w-12 h-12 bg-gray-900/60 rounded-2xl flex items-center justify-center border border-gray-800 animate-float light-mode:bg-gray-100 light-mode:border-gray-200">
                      <FileCode className="w-6 h-6 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-400 light-mode:text-gray-600 font-display">Awaiting Code Submission</p>
                      <p className="text-[10px] text-gray-500 max-w-xs mt-1 leading-normal">
                        Submit a code file or select a preset calculator sample on the left. AutoDoc Technical Engine will build complete API models.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Export and action tools */}
            {docs && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-900/60 light-mode:border-gray-100">
                <span className="text-[9px] text-gray-500 font-mono">
                  Characters: {(docs[currentTab] || docs.full_docs).length}
                </span>
                
                <div className="flex space-x-2">
                  <button
                    onClick={handleCopyToClipboard}
                    className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-[10px] font-semibold text-gray-400 hover:text-white transition-colors cursor-pointer light-mode:bg-gray-100 light-mode:border-gray-200 light-mode:text-gray-600"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                  
                  <button
                    onClick={handleExportPDF}
                    className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-violet-600/10 border border-violet-500/20 text-[10px] font-semibold text-violet-400 hover:bg-violet-600/20 transition-all cursor-pointer shadow-sm shadow-violet-500/5 glow-violet"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Export PDF</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        
      </div>
      
    </div>
  );
}
