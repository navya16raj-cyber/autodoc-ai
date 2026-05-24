import React from 'react';

/**
 * A beautiful premium glassmorphism container that automatically respects Light/Dark states
 * and features subtle hover scaling and glow transitions.
 */
export default function GlassCard({ children, className = '', hoverGlow = false, onClick }) {
  const isLight = document.body.classList.contains('light-mode');
  
  return (
    <div
      onClick={onClick}
      className={`
        glass-panel 
        rounded-2xl 
        p-6 
        transition-all 
        duration-300 
        ${hoverGlow ? 'hover:scale-[1.01] hover:border-violet-500/30 hover:shadow-violet-500/10' : ''}
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
