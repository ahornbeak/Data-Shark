import React from 'react';

interface HeaderProps {
  onGoHome: () => void;
  onManageTemplates: () => void;
  onManageSOP: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onGoHome, onManageTemplates, onManageSOP }) => {
  return (
    <header className="w-full p-6 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4 cursor-pointer group" onClick={onGoHome}>
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-cyan-400 to-blue-600 rounded-2xl blur opacity-40 group-hover:opacity-75 transition duration-200"></div>
            <div className="relative w-14 h-14 bg-slate-900 rounded-xl border border-slate-700 flex items-center justify-center shadow-2xl overflow-hidden">
                <div className="text-3xl animate-bounce-slow transform group-hover:scale-110 transition-transform duration-300">
                  🦈
                </div>
                {/* Bubble decoration */}
                <div className="absolute top-1 right-2 text-[8px] opacity-50 animate-pulse">🫧</div>
                <div className="absolute top-3 right-1 text-[6px] opacity-40 animate-pulse delay-75">🫧</div>
            </div>
          </div>
          
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 tracking-tight uppercase italic transform -skew-x-6">
              Data Shark
            </h1>
            <p className="text-sm font-bold text-cyan-400 flex items-center gap-2">
              <span className="text-xs">⚓</span> I eat data!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
            <button 
                onClick={onManageSOP}
                className="text-xs font-medium text-slate-400 hover:text-white flex items-center gap-2 transition-colors px-3 py-2 rounded hover:bg-slate-800 border border-transparent hover:border-slate-700"
            >
                <span className="text-lg">📋</span> SOP Rules
            </button>
            <div className="h-6 w-px bg-slate-800 mx-1"></div>
            <button 
                onClick={onManageTemplates}
                className="text-xs font-medium text-slate-400 hover:text-white flex items-center gap-2 transition-colors px-3 py-2 rounded hover:bg-slate-800 border border-transparent hover:border-slate-700"
            >
                <span className="text-lg">⚙️</span> Manage Templates
            </button>
            <span className="text-[10px] text-slate-500 font-mono bg-slate-800 px-2 py-1 rounded border border-slate-700">v1.2.0</span>
        </div>
      </div>
    </header>
  );
};