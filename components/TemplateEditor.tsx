import React, { useState } from 'react';
import { ImportTemplate, ColumnSchema, ValidationType } from '../types';

interface TemplateEditorProps {
  initialTemplate?: ImportTemplate;
  onSave: (template: ImportTemplate) => void;
  onCancel: () => void;
}

const VALIDATION_TYPES: ValidationType[] = ['string', 'number', 'email', 'phone', 'date', 'boolean'];

export const TemplateEditor: React.FC<TemplateEditorProps> = ({ initialTemplate, onSave, onCancel }) => {
  const [name, setName] = useState(initialTemplate?.name || '');
  const [description, setDescription] = useState(initialTemplate?.description || '');
  const [icon, setIcon] = useState(initialTemplate?.icon || '📁');
  const [columns, setColumns] = useState<ColumnSchema[]>(initialTemplate?.columns || []);

  const handleAddColumn = () => {
    setColumns([
      ...columns,
      {
        key: `col_${Date.now()}`,
        label: 'New Column',
        description: 'Description for extraction',
        validation: { type: 'string' }
      }
    ]);
  };

  const handleUpdateColumn = (index: number, field: keyof ColumnSchema, value: any) => {
    const newCols = [...columns];
    newCols[index] = { ...newCols[index], [field]: value };
    setColumns(newCols);
  };

  const handleUpdateValidation = (index: number, field: string, value: any) => {
    const newCols = [...columns];
    const currentValidation = newCols[index].validation || {};
    
    // Checkbox handling for boolean
    if (field === 'required') {
        newCols[index] = { 
            ...newCols[index], 
            validation: { ...currentValidation, required: value }
        };
    } else {
        newCols[index] = { 
            ...newCols[index], 
            validation: { ...currentValidation, [field]: value }
        };
    }
    setColumns(newCols);
  };

  const handleDeleteColumn = (index: number) => {
    setColumns(columns.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (!name.trim()) return alert("Template name is required");
    if (columns.length === 0) return alert("At least one column is required");

    const template: ImportTemplate = {
      id: initialTemplate?.id || crypto.randomUUID(),
      name,
      description,
      icon,
      columns
    };
    onSave(template);
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl animate-fade-in">
      <h2 className="text-2xl font-bold text-white mb-6">
        {initialTemplate ? 'Edit Template' : 'Create New Template'}
      </h2>

      {/* General Info */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="md:col-span-1">
          <label className="block text-xs font-mono text-slate-400 mb-1">Icon</label>
          <input
            type="text"
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 text-white rounded p-2 text-center text-2xl focus:border-cyan-500 focus:outline-none"
            maxLength={2}
          />
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs font-mono text-slate-400 mb-1">Template Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 text-white rounded p-2 focus:border-cyan-500 focus:outline-none"
            placeholder="e.g., Weekly Sales Report"
          />
        </div>
        <div className="md:col-span-4">
          <label className="block text-xs font-mono text-slate-400 mb-1">Description (Guides the AI)</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 text-white rounded p-2 focus:border-cyan-500 focus:outline-none h-20"
            placeholder="Describe what this data represents..."
          />
        </div>
      </div>

      {/* Columns Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-cyan-400">Data Columns</h3>
          <button
            onClick={handleAddColumn}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-cyan-900 px-3 py-1 rounded transition-colors"
          >
            + Add Column
          </button>
        </div>

        <div className="space-y-3">
          {columns.map((col, idx) => (
            <div key={idx} className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 group hover:border-slate-600 transition-colors">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                
                {/* Basic Info */}
                <div className="md:col-span-3">
                    <label className="text-[10px] text-slate-500 uppercase">Label</label>
                    <input
                        type="text"
                        value={col.label}
                        onChange={(e) => handleUpdateColumn(idx, 'label', e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 text-white text-sm rounded p-1.5 focus:border-cyan-500 focus:outline-none"
                        placeholder="Display Name"
                    />
                </div>
                <div className="md:col-span-3">
                    <label className="text-[10px] text-slate-500 uppercase">Key (System)</label>
                    <input
                        type="text"
                        value={col.key}
                        onChange={(e) => handleUpdateColumn(idx, 'key', e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 text-slate-300 font-mono text-xs rounded p-1.5 focus:border-cyan-500 focus:outline-none"
                        placeholder="camelCaseKey"
                    />
                </div>
                
                {/* Description for AI */}
                <div className="md:col-span-5">
                    <label className="text-[10px] text-slate-500 uppercase">Extraction Context</label>
                    <input
                        type="text"
                        value={col.description}
                        onChange={(e) => handleUpdateColumn(idx, 'description', e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded p-1.5 focus:border-cyan-500 focus:outline-none"
                        placeholder="Help the AI find this..."
                    />
                </div>

                <div className="md:col-span-1 flex justify-end pt-5">
                     <button onClick={() => handleDeleteColumn(idx)} className="text-red-500 hover:text-red-400">
                        ✕
                     </button>
                </div>

                {/* Validation Row */}
                <div className="md:col-span-12 flex flex-wrap gap-4 mt-2 pt-2 border-t border-slate-700/50">
                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            checked={col.validation?.required || false}
                            onChange={(e) => handleUpdateValidation(idx, 'required', e.target.checked)}
                            className="mr-2 rounded bg-slate-700 border-slate-600 text-cyan-600 focus:ring-cyan-600 focus:ring-offset-slate-900"
                        />
                        <span className="text-xs text-slate-400">Required</span>
                    </div>

                    <div className="flex items-center gap-2">
                        <label className="text-xs text-slate-400">Type:</label>
                        <select
                            value={col.validation?.type || 'string'}
                            onChange={(e) => handleUpdateValidation(idx, 'type', e.target.value)}
                            className="bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded p-1 focus:outline-none"
                        >
                            {VALIDATION_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>

                    {col.validation?.type === 'number' && (
                        <>
                             <input
                                type="number"
                                placeholder="Min"
                                value={col.validation?.min ?? ''}
                                onChange={(e) => handleUpdateValidation(idx, 'min', e.target.value ? Number(e.target.value) : undefined)}
                                className="w-16 bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded p-1"
                            />
                             <input
                                type="number"
                                placeholder="Max"
                                value={col.validation?.max ?? ''}
                                onChange={(e) => handleUpdateValidation(idx, 'max', e.target.value ? Number(e.target.value) : undefined)}
                                className="w-16 bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded p-1"
                            />
                        </>
                    )}
                </div>
              </div>
            </div>
          ))}

          {columns.length === 0 && (
              <div className="text-center py-8 border-2 border-dashed border-slate-800 rounded-lg text-slate-500">
                  No columns defined. Add one to get started.
              </div>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-slate-700">
        <button
          onClick={onCancel}
          className="px-4 py-2 rounded text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          className="px-6 py-2 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-semibold shadow-lg shadow-cyan-900/20 transition-all"
        >
          Save Template
        </button>
      </div>
    </div>
  );
};
