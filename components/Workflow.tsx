import React, { useRef, useState, useEffect } from 'react';
import { useStore } from '../store';
import { TagInput } from './TagInput';
import { generateCodes, sanitizeFilename } from '../utils';
import { ATTRIBUTE_LABELS } from '../constants';
import { Upload, Lock, Unlock, ArrowRight, Image as ImageIcon, CheckCircle2, Trash2 } from 'lucide-react';
import { AttributeKey } from '../types';

export const Workflow: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { 
    files, 
    currentFileIndex, 
    addFiles, 
    selectFile, 
    processCurrentFile,
    clearFiles,
    dictionary, 
    selections, 
    setSelection, 
    productName, 
    setProductName,
    isNameLocked,
    toggleNameLock
  } = useStore();

  const [sequence, setSequence] = useState('01');

  const currentFile = currentFileIndex >= 0 ? files[currentFileIndex] : null;

  // Generate codes for preview
  const { spu, sku, fileName, isValid, missingFields } = generateCodes(selections, productName, sequence);

  // Handle file drop
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  const handleRename = () => {
    if (!isValid || !currentFile) return;
    
    // In a real electron app, this would use fs.rename
    // Here we simulate it
    console.log(`Renaming ${currentFile.name} to ${fileName}`);
    processCurrentFile(fileName);
    
    // Simulate auto-increment logic for next item if name is locked
    if (isNameLocked) {
        // Logic: if same name, increment sequence. 
        // For simplicity, we just randomizing or incrementing here 
        // In reality, this needs to check DB for existing SKUs
        const nextSeq = (parseInt(sequence) + 1).toString().padStart(2, '0');
        setSequence(nextSeq);
    } else {
        setSequence('01');
    }
  };

  const handleClear = () => {
    if (window.confirm("Are you sure you want to clear all images?")) {
        clearFiles();
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            if (currentFileIndex < files.length - 1) selectFile(currentFileIndex + 1);
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            if (currentFileIndex > 0) selectFile(currentFileIndex - 1);
        }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentFileIndex, files.length, selectFile]);

  // If no files, show upload state
  if (files.length === 0) {
    return (
      <div 
        className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-ui-300 m-8 rounded-xl bg-ui-50 hover:bg-ui-100 transition-colors cursor-pointer"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={() => fileInputRef.current?.click()}
      >
        <input 
            type="file" 
            multiple 
            accept="image/*" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={(e) => e.target.files && addFiles(Array.from(e.target.files))}
        />
        <div className="bg-white p-4 rounded-full shadow-sm mb-4">
            <Upload className="text-brand-500 w-10 h-10" />
        </div>
        <h3 className="text-xl font-semibold text-ui-800">Drag & Drop Shoe Images</h3>
        <p className="text-ui-500 mt-2">or click to browse local files</p>
      </div>
    );
  }

  return (
    <div className="flex h-full overflow-hidden">
      {/* LEFT SIDEBAR: File List */}
      <div className="w-64 bg-white border-r border-ui-200 flex flex-col">
        <div className="p-4 border-b border-ui-100 bg-ui-50 flex items-center justify-between">
           <h3 className="font-semibold text-ui-700 flex items-center gap-2">
             <ImageIcon size={18} />
             Gallery ({files.length})
           </h3>
           <button 
                onClick={handleClear}
                className="p-1.5 text-ui-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                title="Clear all files"
           >
               <Trash2 size={16} />
           </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {files.map((file, idx) => (
            <div
              key={file.id}
              onClick={() => selectFile(idx)}
              className={`
                group flex items-center gap-3 p-2 rounded-md cursor-pointer text-sm transition-colors
                ${idx === currentFileIndex ? 'bg-brand-50 border border-brand-200' : 'hover:bg-ui-50 border border-transparent'}
              `}
            >
               <div className="w-10 h-10 rounded bg-ui-200 overflow-hidden flex-shrink-0 relative">
                  <img src={file.url} className="w-full h-full object-cover" alt="" />
                  {file.status === 'processed' && (
                      <div className="absolute inset-0 bg-green-500/50 flex items-center justify-center">
                          <CheckCircle2 className="text-white w-5 h-5" />
                      </div>
                  )}
               </div>
               <div className="flex-1 min-w-0">
                  <p className={`truncate font-medium ${idx === currentFileIndex ? 'text-brand-700' : 'text-ui-700'}`}>
                    {file.status === 'processed' && file.processedName ? file.processedName : file.name}
                  </p>
                  <p className="text-xs text-ui-400 truncate">{file.status === 'processed' ? 'Renamed' : 'Pending'}</p>
               </div>
            </div>
          ))}
        </div>
        <div className="p-3 border-t border-ui-200">
             <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2 text-xs font-medium text-ui-600 border border-ui-300 rounded hover:bg-ui-50"
             >
                + Add More Images
             </button>
             <input 
                type="file" 
                multiple 
                accept="image/*" 
                className="hidden" 
                ref={fileInputRef} 
                onChange={(e) => e.target.files && addFiles(Array.from(e.target.files))}
            />
        </div>
      </div>

      {/* MIDDLE: Image Preview */}
      <div className="flex-1 bg-ui-100 flex flex-col items-center justify-center p-8 overflow-hidden relative">
         {currentFile && (
            <div className="relative max-w-full max-h-full shadow-2xl rounded-lg overflow-hidden border-4 border-white bg-white">
                <img src={currentFile.url} alt="Preview" className="max-h-[70vh] object-contain" />
                {currentFile.status === 'processed' && (
                     <div className="absolute bottom-4 right-4 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold border border-green-200 flex items-center gap-1 shadow-sm">
                        <CheckCircle2 size={14} /> Processed
                     </div>
                )}
            </div>
         )}
         {/* Code Preview Bar */}
         <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-ui-200 p-4 shadow-lg z-10">
            <div className="max-w-4xl mx-auto flex items-center justify-between gap-6">
                <div className="flex-1">
                    <div className="flex items-baseline gap-2 mb-1">
                        <span className="text-xs font-bold text-ui-400 uppercase">SPU CODE</span>
                        <code className="text-lg font-mono font-semibold text-brand-700">{spu || '...'}</code>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-xs font-bold text-ui-400 uppercase">SKU CODE</span>
                        <code className="text-base font-mono text-ui-600">{sku || '...'}</code>
                    </div>
                </div>
                
                <div className="flex flex-col items-end gap-2">
                     <div className="text-xs text-ui-400 font-mono">{fileName || 'Waiting for input...'}</div>
                     <button
                        onClick={handleRename}
                        disabled={!isValid || currentFile?.status === 'processed'}
                        className={`
                            flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold shadow-md transition-all
                            ${!isValid 
                                ? 'bg-ui-200 text-ui-400 cursor-not-allowed' 
                                : currentFile?.status === 'processed'
                                    ? 'bg-green-100 text-green-700 border border-green-200'
                                    : 'bg-brand-600 text-white hover:bg-brand-700 hover:shadow-lg hover:-translate-y-0.5'
                            }
                        `}
                     >
                        {currentFile?.status === 'processed' ? (
                            <>Done <CheckCircle2 size={18} /></>
                        ) : (
                            <>Rename & Next <ArrowRight size={18} /></>
                        )}
                     </button>
                </div>
            </div>
         </div>
      </div>

      {/* RIGHT SIDEBAR: Form */}
      <div className="w-80 bg-white border-l border-ui-200 flex flex-col h-full shadow-xl z-20">
         <div className="p-4 border-b border-ui-100">
            <h2 className="font-bold text-ui-800">Attributes</h2>
            <p className="text-xs text-ui-500">Selections persist across images</p>
         </div>

         <div className="flex-1 overflow-y-auto p-5 pb-24 space-y-6">
            
            {/* Name Input with Lock */}
            <div className="bg-ui-50 p-3 rounded-lg border border-ui-200">
                <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-ui-500 uppercase tracking-wider">Product Name</label>
                    <button 
                        onClick={toggleNameLock}
                        title={isNameLocked ? "Name locked (persists on change)" : "Name unlocked (clears on change)"}
                        className={`p-1 rounded hover:bg-ui-200 ${isNameLocked ? 'text-brand-600' : 'text-ui-400'}`}
                    >
                        {isNameLocked ? <Lock size={14} /> : <Unlock size={14} />}
                    </button>
                </div>
                <input 
                    type="text" 
                    value={productName}
                    onChange={(e) => setProductName(sanitizeFilename(e.target.value))}
                    placeholder="e.g. Audrey"
                    className="w-full px-3 py-2 bg-white border border-ui-300 rounded text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                />
                 <div className="flex items-center justify-between mt-2">
                    <label className="text-[10px] font-bold text-ui-400 uppercase tracking-wider">Sequence</label>
                    <input 
                        type="text"
                        value={sequence}
                        onChange={(e) => setSequence(e.target.value.replace(/[^0-9]/g, ''))}
                        className="w-12 px-2 py-1 text-right text-xs bg-white border border-ui-300 rounded"
                    />
                </div>
            </div>

            {/* Render Dictionary Sections */}
            {/* The order here simulates the drag-drop order requirement. 
                For a real drag-drop implementation, we would map over a 'sectionOrder' state array */}
            {(['category', 'style', 'detail', 'material', 'heelHeight', 'heelShape', 'color'] as AttributeKey[]).map(key => (
                <TagInput 
                    key={key}
                    label={ATTRIBUTE_LABELS[key]}
                    items={dictionary[key]}
                    value={selections[key]}
                    onChange={(val) => setSelection(key, val)}
                />
            ))}

            {missingFields.length > 0 && (
                <div className="p-3 bg-red-50 text-red-700 text-xs rounded border border-red-100">
                    <strong>Missing:</strong> {missingFields.join(', ')}
                </div>
            )}
         </div>
      </div>
    </div>
  );
};