import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

// Import Pages
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import DocGenerator from './pages/DocGenerator';
import PRAnalyzer from './pages/PRAnalyzer';
import DeploymentSummary from './pages/DeploymentSummary';
import AboutProject from './pages/AboutProject';

export default function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [apiKey, setApiKey] = useState('');
  const [stats, setStats] = useState({ generatedCount: 0 });

  // Read stored values on boot
  useEffect(() => {
    const storedKey = localStorage.getItem('autodoc_gemini_key');
    if (storedKey) {
      setApiKey(storedKey);
    }
  }, []);

  const handleDocGenerated = () => {
    setStats(prev => ({
      ...prev,
      generatedCount: prev.generatedCount + 1
    }));
  };

  const renderActivePage = () => {
    switch (currentPage) {
      case 'landing':
        return <LandingPage setCurrentPage={setCurrentPage} />;
      case 'dashboard':
        return (
          <Dashboard 
            setCurrentPage={setCurrentPage} 
            stats={stats} 
            apiKey={apiKey} 
          />
        );
      case 'generator':
        return (
          <DocGenerator 
            apiKey={apiKey} 
            onDocGenerated={handleDocGenerated} 
          />
        );
      case 'pr-analyzer':
        return (
          <PRAnalyzer 
            apiKey={apiKey} 
            onDocGenerated={handleDocGenerated} 
          />
        );
      case 'deployment':
        return (
          <DeploymentSummary 
            apiKey={apiKey} 
            onDocGenerated={handleDocGenerated} 
          />
        );
      case 'about':
        return <AboutProject />;
      default:
        return <LandingPage setCurrentPage={setCurrentPage} />;
    }
  };

  // Adjust container margins depending on whether sidebar is open or closed
  const mainMargin = sidebarOpen ? 'md:ml-64' : 'md:ml-20';

  return (
    <div className="min-h-screen relative bg-gray-950 text-gray-100 font-sans transition-colors duration-300 light-mode:bg-gray-50 light-mode:text-gray-900 overflow-x-hidden">
      
      {/* Sidebar Navigation */}
      <Sidebar 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage} 
        isOpen={sidebarOpen} 
        setIsOpen={setSidebarOpen} 
      />

      {/* Main Content Layout Container */}
      <div className={`transition-all duration-300 min-h-screen flex flex-col ${mainMargin} ml-20`}>
        
        {/* Header toolbar */}
        <Header 
          currentPage={currentPage} 
          apiKey={apiKey} 
          setApiKey={setApiKey} 
          stats={stats} 
        />

        {/* Page Switch Animating Containers */}
        <main className="flex-1 relative overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="w-full h-full"
            >
              {renderActivePage()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      
    </div>
  );
}
