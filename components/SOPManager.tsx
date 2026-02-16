import React, { useState } from 'react';
import { MigrationSOP } from '../types';

interface SOPManagerProps {
  sop: MigrationSOP;
  onSave: (sop: MigrationSOP) => void;
  onCancel: () => void;
}

export const SOPManager: React.FC<SOPManagerProps> = ({ sop, onSave, onCancel }) => {
  const [instructions, setInstructions] = useState(sop.instructions);

  const handleSave = () => {
    onSave({
      ...sop,
      instructions
    });
  };

  return (
    <div className="w-full h-full overflow-y-auto">
        <div className="max-w-4xl mx-auto p-6 animate-fade-in pb-20">
        <div className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-800 bg-slate-800/50">
            <div className="flex items-center gap-4 mb-2">
                <div className="w-12 h-12 bg-cyan-900/30 rounded-lg flex items-center justify-center border border-cyan-800 text-2xl">
                📋
                </div>
                <div>
                <h2 className="text-2xl font-bold text-white">Migration Order of Operations</h2>
                <p className="text-slate-400">Define the Standard Operating Procedures (SOP) for this migration.</p>
                </div>
            </div>
            </div>

            <div className="p-6">
            <div className="mb-6">
                <div className="bg-blue-900/20 border border-blue-800 rounded-lg p-4 mb-6">
                <h4 className="text-blue-300 font-semibold mb-2 flex items-center gap-2">
                    <span className="text-lg">ℹ️</span> How this works
                </h4>
                <p className="text-slate-300 text-sm leading-relaxed">
                    These instructions are fed directly to the <strong>Data Shark</strong> AI. 
                    Use this space to define global rules such as unit conversions (e.g., "Convert all lengths to inches"), 
                    linking logic (e.g., "Ensure Customer Display Names match exactly"), or specific formatting requirements.
                </p>
                </div>

                <label className="block text-sm font-semibold text-slate-300 uppercase tracking-wide mb-2">
                Global Migration Instructions
                </label>
                <textarea
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                className="w-full h-96 bg-slate-800 text-slate-200 font-mono text-sm p-4 rounded-lg border border-slate-700 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none resize-none leading-relaxed"
                placeholder="1. Import Customer Data..."
                />
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-800">
                <button
                onClick={() => setInstructions(DEFAULT_SOP_TEXT)}
                className="text-slate-500 hover:text-slate-300 text-sm underline transition-colors"
                >
                Reset to Default SOP
                </button>
                <div className="flex gap-3">
                <button
                    onClick={onCancel}
                    className="px-6 py-2 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-800 transition-colors"
                >
                    Cancel
                </button>
                <button
                    onClick={handleSave}
                    className="px-6 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold shadow-lg shadow-cyan-900/20 transition-all hover:-translate-y-0.5"
                >
                    Save Operations
                </button>
                </div>
            </div>
            </div>
        </div>
        </div>
    </div>
  );
};

const DEFAULT_SOP_TEXT = `1. Import Customer Data
Import customer records using the Sharper template (Name, Email, Address, Phone). Ensure the display names match exactly across all files. If emails contain multiple addresses, separate them into the primary email and CC email fields.

2. Import Vessel Data
Import vessel records using the template. Ensure accurate Customer Display Name linkage, Vessel Name, Type, and dimensions (LOA, Beam, Draft) converted to inches. *This same methodology and schema is used for Campground RV imports also.

3. Prepare and Import Rent Roll
Finalize the rent roll data to reflect current slip assignments. Verify that all Customer Display Names and Space Names match the data already imported into the system. *This same methodology and schema is used for Campground Rent Roll imports also.`;