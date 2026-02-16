import React, { useState, useRef } from 'react';
import { ImportTemplate } from '../types';
import * as XLSX from 'xlsx';

interface IngestionZoneProps {
  template: ImportTemplate;
  onProcess: (data: string) => void;
  onBack: () => void;
}

export const IngestionZone: React.FC<IngestionZoneProps> = ({ template, onProcess, onBack }) => {
  const [text, setText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.name.match(/\.xlsx?$/i)) {
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = new Uint8Array(event.target?.result as ArrayBuffer);
                const workbook = XLSX.read(data, { type: 'array' });
                const firstSheet = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheet];
                const csv = XLSX.utils.sheet_to_csv(worksheet);
                setText(csv);
            } catch (err) {
                console.error(err);
                alert("Failed to parse Excel file");
            }
        };
        reader.readAsArrayBuffer(file);
        return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setText(content);
    };
    reader.readAsText(file);
  };

  return (
    <div className="w-full h-full overflow-y-auto">
      <div className="max-w-4xl mx-auto p-6 animate-fade-in-up">
        <div className="flex items-center justify-between mb-6">
          <button 
            onClick={onBack}
            className="text-slate-400 hover:text-white flex items-center gap-2 transition-colors"
          >
            ← Back
          </button>
          <div className="flex items-center gap-3">
              <span className="text-2xl">{template.icon}</span>
              <h2 className="text-2xl font-bold text-white">Importing: {template.name}</h2>
          </div>
          <div className="w-16"></div> {/* Spacer */}
        </div>

        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-xl mb-12">
          <div className="mb-4 flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-300 uppercase tracking-wide">
                  Paste Messy Data Here
              </label>
              <div className="flex gap-2">
                  <button
                      onClick={() => setText('')}
                      className="text-xs text-red-400 hover:text-red-300 px-3 py-1 rounded border border-red-900/50 hover:bg-red-900/20 transition-colors"
                  >
                      Clear
                  </button>
                  <button
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs text-cyan-400 hover:text-cyan-300 px-3 py-1 rounded border border-cyan-900/50 hover:bg-cyan-900/20 transition-colors"
                  >
                      Upload File
                  </button>
                  <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileUpload} 
                      className="hidden" 
                      accept=".txt,.csv,.md,.xls,.xlsx"
                  />
              </div>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Paste your messy ${template.name} data here...\n\nExample:\nOwner: John Doe -- 555-1234\nBoat: The Sea Horse (34ft)\n...\nPage 1 of 90\n...`}
            className="w-full h-96 bg-slate-900 text-slate-300 font-mono text-sm p-4 rounded-lg border border-slate-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none resize-none"
          />

          <div className="mt-6 flex justify-end">
              <button
                  disabled={!text.trim()}
                  onClick={() => onProcess(text)}
                  className={`
                      px-8 py-3 rounded-lg font-bold text-white shadow-lg transition-all
                      ${!text.trim() 
                          ? 'bg-slate-700 cursor-not-allowed opacity-50' 
                          : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 hover:scale-105 active:scale-95 shadow-cyan-900/20'}
                  `}
              >
                  Devour Data 🦈
              </button>
          </div>
        </div>
        
        <p className="mt-4 text-center text-slate-500 text-sm pb-10">
          The Data Shark uses AI to detect patterns. Don't worry about headers, footers, or page numbers.
        </p>
      </div>
    </div>
  );
};