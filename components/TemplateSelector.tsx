import React from 'react';
import { ImportTemplate } from '../types';

interface TemplateSelectorProps {
  templates: ImportTemplate[];
  onSelect: (template: ImportTemplate) => void;
  onManage: () => void;
}

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({ templates, onSelect, onManage }) => {
  return (
    <div className="w-full h-full overflow-y-auto">
      <div className="max-w-5xl mx-auto p-6 animate-fade-in">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-100 mb-4">Select Data Type</h2>
          <p className="text-slate-400">What kind of report are we devouring today?</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-20">
          {templates.map((template) => (
            <button
              key={template.id}
              onClick={() => onSelect(template)}
              className="group relative flex flex-col items-center p-8 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500 rounded-2xl transition-all duration-300 hover:shadow-lg hover:shadow-cyan-900/20 text-left"
            >
              <div className="text-6xl mb-6 group-hover:scale-110 transition-transform duration-300 filter drop-shadow-md">
                {template.icon}
              </div>
              <h3 className="text-xl font-bold text-slate-200 group-hover:text-cyan-400 mb-2">
                {template.name}
              </h3>
              <p className="text-sm text-slate-400 text-center leading-relaxed mb-4">
                {template.description}
              </p>
              <div className="mt-auto flex flex-wrap gap-2 justify-center opacity-60 group-hover:opacity-100 transition-opacity">
                  {template.columns.slice(0, 3).map(col => (
                      <span key={col.key} className="text-[10px] uppercase tracking-wider bg-slate-900 text-slate-500 px-2 py-1 rounded border border-slate-700">
                          {col.label}
                      </span>
                  ))}
                  {template.columns.length > 3 && (
                      <span className="text-[10px] uppercase tracking-wider bg-slate-900 text-slate-500 px-2 py-1 rounded border border-slate-700">
                      +{template.columns.length - 3} more
                  </span>
                  )}
              </div>
            </button>
          ))}

          <button
            onClick={onManage}
            className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-700 hover:border-slate-500 rounded-2xl transition-all duration-300 text-slate-500 hover:text-slate-300 hover:bg-slate-800/20"
          >
              <div className="text-4xl mb-4 opacity-50">+</div>
              <span className="font-semibold">Create / Manage</span>
              <span className="text-xs mt-2">Add new template</span>
          </button>
        </div>
      </div>
    </div>
  );
};