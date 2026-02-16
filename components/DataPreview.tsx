import React, { useState, useEffect } from 'react';
import { ImportTemplate, ParsedDataRow } from '../types';
import { validateRow, validateAll } from '../services/validationService';

interface DataPreviewProps {
  data: ParsedDataRow[];
  template: ImportTemplate;
  onReset: () => void;
}

export const DataPreview: React.FC<DataPreviewProps> = ({ data, template, onReset }) => {
  const [editedData, setEditedData] = useState<ParsedDataRow[]>(data);
  const [showErrors, setShowErrors] = useState(true);
  const [bulkValues, setBulkValues] = useState<Record<string, string>>({});

  // Initial validation run handled by parent or useEffect? 
  // Let's ensure consistency if parent didn't validate.
  useEffect(() => {
    // We re-validate on mount just in case, but usually data is passed in validated.
    // However, keeping local state consistent is good.
    setEditedData(prev => validateAll(prev, template));
  }, [template]);

  const handleCellChange = (rowIndex: number, key: string, value: string) => {
    const newData = [...editedData];
    // Create a copy of the row
    const currentRow = { ...newData[rowIndex] };
    
    // Update value
    currentRow[key] = value;
    
    // Re-validate row
    const errors = validateRow(currentRow, template);
    if (Object.keys(errors).length > 0) {
        currentRow.__errors = errors;
    } else {
        delete currentRow.__errors;
    }

    newData[rowIndex] = currentRow;
    setEditedData(newData);
  };

  const applyBulkFill = (key: string) => {
    const val = bulkValues[key];
    if (val === undefined || val === '') return;

    const newData = editedData.map(row => {
        const currentVal = row[key];
        // Check if cell is effectively empty (null, undefined, or empty string)
        if (currentVal === undefined || currentVal === null || String(currentVal).trim() === '') {
            const updatedRow = { ...row, [key]: val };
            // Validate immediately
            const errors = validateRow(updatedRow, template);
            if (Object.keys(errors).length > 0) {
                updatedRow.__errors = errors;
            } else {
                delete updatedRow.__errors;
            }
            return updatedRow;
        }
        return row;
    });
    
    setEditedData(newData);
    setBulkValues(prev => ({...prev, [key]: ''})); // Clear after apply to indicate success
  };

  const handleDownloadCsv = () => {
    // Generate CSV Header
    const headers = template.columns.map(col => col.key).join(',');
    
    // Generate CSV Rows
    const rows = editedData.map(row => {
      return template.columns.map(col => {
        const val = row[col.key];
        // Don't export __errors
        if (col.key === '__errors') return '';
        
        const cellValue = val === null || val === undefined ? '' : String(val);

        // Escape quotes and wrap in quotes if contains comma
        const stringVal = cellValue.replace(/"/g, '""');
        if (stringVal.includes(',') || stringVal.includes('"') || stringVal.includes('\n')) {
          return `"${stringVal}"`;
        }
        return stringVal;
      }).join(',');
    });

    const csvContent = [headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `clean_${template.id}_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalErrors = editedData.reduce((acc, row) => acc + (row.__errors ? Object.keys(row.__errors).length : 0), 0);
  const rowsWithErrors = editedData.filter(r => r.__errors).length;

  return (
    <div className="w-full h-full flex flex-col p-4 md:p-8 animate-fade-in">
      <div className="flex flex-col md:flex-row items-center justify-between mb-6 gap-4">
        <div>
           <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <span className="text-green-400">✓</span> Data Digested
           </h2>
           <div className="flex items-center gap-4 mt-1">
             <p className="text-slate-400 text-sm">Review {editedData.length} rows.</p>
             {totalErrors > 0 && (
                 <span className="text-red-400 text-sm bg-red-900/20 px-2 py-0.5 rounded border border-red-900/50 flex items-center gap-1 animate-pulse">
                    ⚠️ {totalErrors} issues in {rowsWithErrors} rows
                 </span>
             )}
           </div>
        </div>
        <div className="flex gap-3">
          <div className="flex items-center mr-4">
              <label className="flex items-center cursor-pointer relative">
                  <input 
                    type="checkbox" 
                    checked={showErrors} 
                    onChange={(e) => setShowErrors(e.target.checked)} 
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-cyan-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
                  <span className="ml-3 text-sm font-medium text-slate-300">Highlight Errors</span>
              </label>
          </div>
          <button
            onClick={onReset}
            className="px-4 py-2 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-800 transition-colors"
          >
            Start Over
          </button>
          <button
            onClick={handleDownloadCsv}
            className={`
                px-6 py-2 rounded-lg font-bold shadow-lg transition-all hover:-translate-y-0.5
                ${totalErrors > 0 
                    ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-900/20' 
                    : 'bg-green-600 hover:bg-green-500 text-white shadow-green-900/20'}
            `}
            title={totalErrors > 0 ? "Exporting with errors" : "Download Clean CSV"}
          >
            {totalErrors > 0 ? 'Download Anyway' : 'Download .CSV'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-slate-900 border border-slate-700 rounded-xl shadow-inner relative">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-800 sticky top-0 z-20 shadow-md">
            <tr>
              <th className="p-3 border-b border-slate-700 text-slate-400 font-mono text-xs w-12 text-center bg-slate-800">#</th>
              {template.columns.map(col => (
                <th key={col.key} className="p-3 border-b border-slate-700 text-cyan-400 font-semibold text-sm min-w-[150px] bg-slate-800">
                  <div className="flex flex-col">
                      <span>{col.label}</span>
                      {col.validation?.required && <span className="text-[10px] text-red-400/70 uppercase tracking-wider font-normal">Required</span>}
                  </div>
                </th>
              ))}
            </tr>
            {/* Bulk Fill Row */}
            <tr className="bg-slate-800/90 backdrop-blur-sm border-b border-slate-700">
              <th className="p-2 border-r border-slate-700/50"></th>
              {template.columns.map(col => (
                <th key={`bulk-${col.key}`} className="p-2 border-r border-slate-700/50 last:border-r-0">
                  <div className="relative group/bulk">
                    <input
                        type="text"
                        value={bulkValues[col.key] || ''}
                        onChange={(e) => setBulkValues(prev => ({ ...prev, [col.key]: e.target.value }))}
                        onKeyDown={(e) => e.key === 'Enter' && applyBulkFill(col.key)}
                        placeholder="Fill empty..."
                        className="w-full bg-slate-900/50 border border-slate-600 text-slate-300 text-xs rounded px-2 py-1.5 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 outline-none transition-all placeholder:text-slate-600 placeholder:italic"
                    />
                    <button
                        onClick={() => applyBulkFill(col.key)}
                        disabled={!bulkValues[col.key]}
                        className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-cyan-400 disabled:opacity-0 transition-opacity"
                        title="Apply to all empty cells in column"
                    >
                       <span className="text-[10px] font-bold">⬇️</span>
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {editedData.map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-slate-800/50 transition-colors group">
                <td className="p-3 text-slate-600 text-xs font-mono text-center border-r border-slate-800">{rowIndex + 1}</td>
                {template.columns.map(col => {
                  const errorMsg = row.__errors?.[col.key];
                  const hasError = showErrors && !!errorMsg;
                  
                  return (
                    <td key={col.key} className="p-1 relative border-r border-slate-800/50 last:border-r-0">
                      <div className="relative group/cell">
                          <input
                            type="text"
                            value={String(row[col.key] || '')}
                            onChange={(e) => handleCellChange(rowIndex, col.key, e.target.value)}
                            className={`
                                w-full text-sm p-2 rounded border transition-all
                                focus:outline-none focus:ring-1 
                                ${hasError 
                                    ? 'bg-red-900/20 border-red-500 text-red-200 focus:border-red-400 focus:ring-red-400' 
                                    : 'bg-transparent border-transparent hover:border-slate-700/50 text-slate-300 focus:bg-slate-800 focus:ring-cyan-500/50 focus:border-cyan-500'}
                            `}
                          />
                          {hasError && (
                              <div className="absolute z-30 bottom-full left-0 mb-1 hidden group-hover/cell:block">
                                  <div className="bg-red-600 text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap">
                                      {errorMsg}
                                      <div className="absolute top-full left-4 -mt-1 border-4 border-transparent border-t-red-600"></div>
                                  </div>
                              </div>
                          )}
                          {hasError && (
                              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-red-500 pointer-events-none text-xs">!</span>
                          )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        
        {editedData.length === 0 && (
           <div className="flex items-center justify-center h-64 text-slate-500">
               No data found. Try pasting different content.
           </div>
        )}
      </div>
    </div>
  );
};