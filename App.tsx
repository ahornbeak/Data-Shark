import React, { useState } from 'react';
import { Header } from './components/Header';
import { TemplateSelector } from './components/TemplateSelector';
import { IngestionZone } from './components/IngestionZone';
import { LoadingState } from './components/LoadingState';
import { DataPreview } from './components/DataPreview';
import { TemplateManager } from './components/TemplateManager';
import { SOPManager } from './components/SOPManager';
import { AppState, ImportTemplate, ParsedDataRow, ProcessingError, MigrationSOP } from './types';
import { IMPORT_TEMPLATES as DEFAULT_TEMPLATES } from './constants';
import { parseWithGemini } from './services/geminiService';
import { validateAll } from './services/validationService';

const DEFAULT_SOP: MigrationSOP = {
  instructions: `1. Import Customer Data
Import customer records using the Sharper template (Name, Email, Address, Phone). Ensure the display names match exactly across all files. If emails contain multiple addresses, separate them into the primary email and CC email fields.

2. Import Vessel Data
Import vessel records using the template. Ensure accurate Customer Display Name linkage, Vessel Name, Type, and dimensions (LOA, Beam, Draft) converted to inches. *This same methodology and schema is used for Campground RV imports also.

3. Prepare and Import Rent Roll
Finalize the rent roll data to reflect current slip assignments. Verify that all Customer Display Names and Space Names match the data already imported into the system. *This same methodology and schema is used for Campground Rent Roll imports also.`,
  conversions: []
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.SELECT_TEMPLATE);
  const [templates, setTemplates] = useState<ImportTemplate[]>(DEFAULT_TEMPLATES);
  const [selectedTemplate, setSelectedTemplate] = useState<ImportTemplate | null>(null);
  const [parsedData, setParsedData] = useState<ParsedDataRow[]>([]);
  const [error, setError] = useState<ProcessingError | null>(null);
  const [sop, setSop] = useState<MigrationSOP>(DEFAULT_SOP);

  const handleTemplateSelect = (template: ImportTemplate) => {
    setSelectedTemplate(template);
    setState(AppState.INGEST_DATA);
    setError(null);
  };

  const handleManageTemplates = () => {
      setState(AppState.MANAGE_TEMPLATES);
      setError(null);
  };

  const handleManageSOP = () => {
      setState(AppState.SOP_MANAGER);
      setError(null);
  };

  const handleSaveTemplate = (updatedTemplate: ImportTemplate) => {
      setTemplates(prev => {
          const exists = prev.find(t => t.id === updatedTemplate.id);
          if (exists) {
              return prev.map(t => t.id === updatedTemplate.id ? updatedTemplate : t);
          } else {
              return [...prev, updatedTemplate];
          }
      });
  };

  const handleDeleteTemplate = (id: string) => {
      setTemplates(prev => prev.filter(t => t.id !== id));
  };

  const handleProcessData = async (rawData: string) => {
    if (!selectedTemplate) return;

    setState(AppState.PROCESSING);
    setError(null);

    try {
      // Pass the current SOP to the Gemini service
      const data = await parseWithGemini(rawData, selectedTemplate, sop);
      const validatedData = validateAll(data, selectedTemplate);
      setParsedData(validatedData);
      setState(AppState.REVIEW_DATA);
    } catch (e: any) {
      console.error(e);
      setError({ message: e.message || "Unknown error occurred" });
      setState(AppState.ERROR);
    }
  };

  const handleGoHome = () => {
    setState(AppState.SELECT_TEMPLATE);
    setSelectedTemplate(null);
    setParsedData([]);
    setError(null);
  };

  const handleBack = () => {
    handleGoHome();
  };

  const handleReset = () => {
    setState(AppState.INGEST_DATA);
    setParsedData([]);
    setError(null);
  };

  const handleSaveSOP = (newSop: MigrationSOP) => {
      setSop(newSop);
      handleGoHome();
  };

  const renderContent = () => {
    switch (state) {
      case AppState.SELECT_TEMPLATE:
        return (
            <TemplateSelector 
                templates={templates}
                onSelect={handleTemplateSelect} 
                onManage={handleManageTemplates}
            />
        );
      
      case AppState.MANAGE_TEMPLATES:
        return (
            <TemplateManager
                templates={templates}
                onSave={handleSaveTemplate}
                onDelete={handleDeleteTemplate}
                onBack={handleGoHome}
            />
        );

      case AppState.SOP_MANAGER:
        return (
            <SOPManager 
                sop={sop}
                onSave={handleSaveSOP}
                onCancel={handleGoHome}
            />
        );

      case AppState.INGEST_DATA:
        return selectedTemplate ? (
          <IngestionZone 
            template={selectedTemplate} 
            onProcess={handleProcessData} 
            onBack={handleBack} 
          />
        ) : null;

      case AppState.PROCESSING:
        return <LoadingState />;

      case AppState.REVIEW_DATA:
        return selectedTemplate ? (
          <DataPreview 
            data={parsedData} 
            template={selectedTemplate} 
            onReset={handleReset} 
          />
        ) : null;

      case AppState.ERROR:
        return (
          <div className="w-full h-full flex items-center justify-center p-6">
            <div className="max-w-2xl w-full p-8 bg-red-900/20 border border-red-800 rounded-xl text-center">
                <h3 className="text-2xl font-bold text-red-400 mb-4">Oh no! Indigestion.</h3>
                <p className="text-slate-300 mb-8">{error?.message}</p>
                <div className="flex gap-4 justify-center">
                    <button 
                        onClick={() => setState(AppState.INGEST_DATA)}
                        className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors"
                    >
                        Try Again
                    </button>
                </div>
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-[#0f172a] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0f172a] to-black overflow-hidden">
      <Header 
        onGoHome={handleGoHome} 
        onManageTemplates={handleManageTemplates} 
        onManageSOP={handleManageSOP}
      />
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-900 to-transparent opacity-50"></div>
        <div className="absolute -left-20 top-20 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -right-20 bottom-20 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl pointer-events-none"></div>
        
        {renderContent()}
      </main>
    </div>
  );
};

export default App;