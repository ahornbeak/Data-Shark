import React, { useEffect, useState } from 'react';

const MESSAGES = [
  "Devouring messy data...",
  "Swimming through page headers...",
  "Filtering out barnacles...",
  "Aligning rows in the current...",
  "Polishing the hull...",
  "Preparing the feast..."
];

export const LoadingState: React.FC = () => {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % MESSAGES.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center py-20 animate-fade-in">
      <div className="relative w-24 h-24 mb-8">
        <div className="absolute inset-0 border-4 border-cyan-900 rounded-full opacity-25"></div>
        <div className="absolute inset-0 border-4 border-cyan-400 rounded-full border-t-transparent animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center text-3xl">
            🦈
        </div>
      </div>
      <h3 className="text-xl font-semibold text-cyan-300 mb-2">Devouring...</h3>
      <p className="text-slate-400 text-sm font-mono h-6 transition-all duration-500 ease-in-out text-center px-4">
        {MESSAGES[msgIndex]}
      </p>
    </div>
  );
};