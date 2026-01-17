import React, { useState } from 'react';
import { Workflow } from './components/Workflow';
import { DictionaryEditor } from './components/DictionaryEditor';
import { Settings, Image as ImageIcon, Box } from 'lucide-react';

// Navigation Tabs
type Tab = 'workflow' | 'dictionary';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('workflow');

  return (
    <div className="flex flex-col h-screen bg-ui-50">
      {/* Header / Nav */}
      <header className="bg-white border-b border-ui-200 h-14 flex items-center justify-between px-6 flex-shrink-0 z-30">
        <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold shadow-sm">
                DQ
            </div>
            <h1 className="font-bold text-ui-800 text-lg tracking-tight">Shoe SKU Master</h1>
        </div>
        
        <nav className="flex items-center gap-1 bg-ui-100 p-1 rounded-lg">
            <button 
                onClick={() => setActiveTab('workflow')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'workflow' ? 'bg-white text-brand-700 shadow-sm' : 'text-ui-500 hover:text-ui-700'}`}
            >
                <ImageIcon size={16} />
                Workflow
            </button>
            <button 
                onClick={() => setActiveTab('dictionary')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'dictionary' ? 'bg-white text-brand-700 shadow-sm' : 'text-ui-500 hover:text-ui-700'}`}
            >
                <Settings size={16} />
                Dictionary
            </button>
        </nav>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative">
        {activeTab === 'workflow' ? <Workflow /> : <DictionaryEditor />}
      </main>
    </div>
  );
}

export default App;
