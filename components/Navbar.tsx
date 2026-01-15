
import React from 'react';

interface NavbarProps {
  onGoHome: () => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onGoHome, onOpenAbout, onOpenContact }) => {
  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        <div 
          onClick={onGoHome}
          className="flex items-center cursor-pointer group"
        >
          <div className="bg-green-600 p-2 rounded-lg transition-transform group-hover:scale-105">
            <span className="text-white font-bold text-xl tracking-tight">C</span>
          </div>
          <div className="ml-2 flex items-center">
            <h1 className="text-green-800 font-bold text-lg">CTAIT</h1>
            <span className="ml-2 bg-slate-100 text-slate-500 text-[10px] px-1.5 py-0.5 rounded font-black uppercase tracking-widest border border-slate-200">
              Beta
            </span>
          </div>
        </div>
        
        <div className="flex space-x-4">
          <button 
            onClick={onOpenAbout}
            className="text-slate-500 text-sm font-medium hover:text-green-600 transition-colors"
          >
            À propos
          </button>
          <button 
            onClick={onOpenContact}
            className="text-slate-500 text-sm font-medium hover:text-green-600 transition-colors"
          >
            Contact
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
