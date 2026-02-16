import React, { useState, useRef } from 'react';
import { ImportTemplate } from '../types';
import { TemplateEditor } from './TemplateEditor';
import { generateTemplateFromSample } from '../services/geminiService';
import * as XLSX from 'xlsx';

interface TemplateManagerProps {
  templates: ImportTemplate[];
  onSave: (template: ImportTemplate) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
}

export const TemplateManager: React.FC<TemplateManagerProps> = ({ templates, onSave, onDelete, onBack }) => {
  const [editingTemplate, setEditingTemplate] = useState<ImportTemplate | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleEdit = (t: ImportTemplate) => {
    setEditingTemplate(t);
    setIsCreating(false);
  };

  const handleCreate = () => {
    setEditingTemplate(undefined as any); // Reset
    setIsCreating(true);
  };

  const handleSaveWrapper = (t: ImportTemplate) => {
    onSave(t);
    setEditingTemplate(null);
    setIsCreating(false);
  };

  const handleCancel = () => {
    setEditingTemplate(null);
    setIsCreating(false);
  };

  const processContent = async (content: string, fileName: string) => {
    try {
        // Extract potential name from file
        const rawName = fileName.replace(/\.[^/.]+$/, ""); // strip extension
        const formattedName = rawName
            .replace(/[-_]/g, ' ') // replace separators with spaces
            .replace(/\b\w/g, l => l.toUpperCase()); // Title Case

        const generatedTemplate = await generateTemplateFromSample(content);
        
        // Override the AI generated name with the file name
        generatedTemplate.name = formattedName || generatedTemplate.name;

        setEditingTemplate(generatedTemplate);
        setIsCreating(false); // We show the editor with the populated template
    } catch (err) {
        console.error(err);
        alert("Failed to analyze file. The Data Shark hit a snag.");
    } finally {
        setIsGenerating(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsGenerating(true);

    // Handle Excel files
    if (file.name.match(/\.xlsx?$/i)) {
        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const data = new Uint8Array(e.target?.result as ArrayBuffer);
                const workbook = XLSX.read(data, { type: 'array' });
                
                // Get the first sheet
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];
                
                // Convert to CSV
                const csvContent = XLSX.utils.sheet_to_csv(worksheet);
                await processContent(csvContent, file.name);
            } catch (error) {
                console.error("Excel parse error:", error);
                alert("Could not read Excel file. Ensure it is not corrupted.");
                setIsGenerating(false);
            }
        };
        reader.readAsArrayBuffer(file);
        return;
    }

    // Handle Text/CSV files
    const reader = new FileReader();
    reader.onload = async (event) => {
        const content = event.target?.result as string;
        await processContent(content, file.name);
    };
    reader.onerror = () => {
        alert("Error reading file.");
        setIsGenerating(false);
    };
    reader.readAsText(file);
  };

  if (isCreating || editingTemplate) {
    return (
      <div className="w-full h-full overflow-y-auto">
        <div className="max-w-5xl mx-auto p-6 pb-20">
            <button onClick={handleCancel} className="mb-4 text-slate-400 hover:text-white flex items-center gap-2">
            ← Back to List
            </button>
            <TemplateEditor 
                initialTemplate={editingTemplate || undefined} 
                onSave={handleSaveWrapper} 
                onCancel={handleCancel} 
            />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-y-auto">
        <div className="max-w-5xl mx-auto p-6 animate-fade-in pb-20">
        <div className="flex items-center justify-between mb-8">
            <div>
                <h2 className="text-3xl font-bold text-white mb-2">Manage Templates</h2>
                <p className="text-slate-400">Customize what data The Data Shark extracts.</p>
            </div>
            <div className="flex gap-4">
                <button
                    onClick={onBack}
                    className="px-4 py-2 border border-slate-600 text-slate-300 rounded hover:bg-slate-800 transition-colors"
                >
                    Done
                </button>
                
                <div className="relative">
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        onChange={handleFileUpload} 
                        accept=".csv,.txt,.json,.md,.xml,.xls,.xlsx"
                    />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isGenerating}
                        className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded font-medium shadow-lg shadow-purple-900/20 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isGenerating ? (
                            <>
                            <span className="animate-spin text-lg">⚙️</span> Analyzing...
                            </>
                        ) : (
                            <>
                            <span className="text-lg">✨</span> Auto-Generate
                            </>
                        )}
                    </button>
                </div>

                <button
                    onClick={handleCreate}
                    disabled={isGenerating}
                    className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded font-medium shadow-lg shadow-cyan-900/20 transition-all disabled:opacity-50"
                >
                    + Manual
                </button>
            </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
            {templates.map(t => (
                <div key={t.id} className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex items-center justify-between hover:border-slate-500 transition-colors">
                    <div className="flex items-center gap-4">
                        <div className="text-4xl bg-slate-900 w-16 h-16 flex items-center justify-center rounded-lg border border-slate-700">
                            {t.icon}
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-white">{t.name}</h3>
                            <p className="text-sm text-slate-400 max-w-md truncate">{t.description}</p>
                            <div className="flex gap-2 mt-2">
                                <span className="text-[10px] bg-slate-900 text-slate-500 px-2 py-0.5 rounded border border-slate-700">
                                    {t.columns.length} Columns
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <button 
                            onClick={() => handleEdit(t)}
                            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded transition-colors text-sm"
                        >
                            Edit
                        </button>
                        <button 
                            onClick={() => {
                                if(window.confirm(`Are you sure you want to delete "${t.name}"?`)) {
                                    onDelete(t.id);
                                }
                            }}
                            className="px-4 py-2 bg-red-900/20 hover:bg-red-900/40 border border-red-900 text-red-400 hover:text-red-300 rounded transition-colors text-sm"
                        >
                            Delete
                        </button>
                    </div>
                </div>
            ))}
        </div>
        </div>
    </div>
  );
};