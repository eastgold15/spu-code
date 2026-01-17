import React, { useState, useEffect } from 'react';
import { useStore } from '../store';
import { Save, RefreshCw } from 'lucide-react';

export const DictionaryEditor: React.FC = () => {
  const { dictionary, updateDictionary, resetDictionary } = useStore();
  const [jsonText, setJsonText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    setJsonText(JSON.stringify(dictionary, null, 2));
  }, [dictionary]);

  const handleSave = () => {
    try {
      const parsed = JSON.parse(jsonText);
      // Basic validation could go here
      // We iterate keys to update store safely
      Object.keys(parsed).forEach(key => {
        // In a real app, strict type checking here
        updateDictionary(key as any, parsed[key]);
      });
      setError(null);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    } catch (e) {
      setError("Invalid JSON format. Please check syntax.");
    }
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset to default dictionary values?')) {
      resetDictionary();
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold text-ui-800">Dictionary Manager</h2>
          <p className="text-ui-500 text-sm mt-1">Edit the JSON below to update dropdown options. Keys (e.g., 'PM', 'PT') will be used in SKU generation.</p>
        </div>
        <div className="flex items-center gap-3">
            <button 
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-ui-600 bg-white border border-ui-300 rounded-md hover:bg-ui-50"
          >
            <RefreshCw size={16} />
            Reset Defaults
          </button>
          <button 
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-md hover:bg-brand-700 shadow-sm"
          >
            <Save size={16} />
            Save Changes
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
          {error}
        </div>
      )}
      
      {success && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-md text-sm">
          Dictionary updated successfully!
        </div>
      )}

      <div className="flex-1 relative border border-ui-300 rounded-lg overflow-hidden shadow-inner">
        <textarea
          className="w-full h-full p-4 font-mono text-sm bg-ui-800 text-ui-100 focus:outline-none resize-none"
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          spellCheck={false}
        />
      </div>
    </div>
  );
};
