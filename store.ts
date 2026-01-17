import { create } from 'zustand';
import { AppState, AttributeKey, DictionaryItem, FileItem } from './types';
import { INITIAL_DICTIONARY } from './constants';

export const useStore = create<AppState>((set, get) => ({
  // Dictionary
  dictionary: INITIAL_DICTIONARY,
  updateDictionary: (key: AttributeKey, items: DictionaryItem[]) => 
    set((state) => ({ dictionary: { ...state.dictionary, [key]: items } })),
  resetDictionary: () => set({ dictionary: INITIAL_DICTIONARY }),

  // Files
  files: [],
  currentFileIndex: -1,
  addFiles: (newFiles: File[]) => {
    const fileItems: FileItem[] = newFiles.map(f => ({
      id: Math.random().toString(36).substring(7),
      name: f.name,
      url: URL.createObjectURL(f),
      status: 'pending'
    }));
    set((state) => {
      const updatedFiles = [...state.files, ...fileItems];
      // Automatically select first file if none selected
      const nextIndex = state.currentFileIndex === -1 && updatedFiles.length > 0 ? 0 : state.currentFileIndex;
      return { files: updatedFiles, currentFileIndex: nextIndex };
    });
  },
  selectFile: (index: number) => {
    const state = get();
    // Logic: When switching files, we KEEP selections, but check Name Lock
    const nextSelections = { ...state.selections };
    const nextName = state.isNameLocked ? state.productName : '';
    
    set({ 
      currentFileIndex: index,
      selections: nextSelections,
      productName: nextName
    });
  },
  processCurrentFile: (newName: string) => {
    set((state) => {
      const updatedFiles = [...state.files];
      if (state.currentFileIndex > -1 && updatedFiles[state.currentFileIndex]) {
        updatedFiles[state.currentFileIndex] = {
          ...updatedFiles[state.currentFileIndex],
          status: 'processed',
          processedName: newName
        };
      }
      
      // Auto advance logic
      let nextIndex = state.currentFileIndex;
      // Find next pending
      const nextPendingIndex = updatedFiles.findIndex((f, i) => i > state.currentFileIndex && f.status === 'pending');
      
      if (nextPendingIndex !== -1) {
        nextIndex = nextPendingIndex;
      }

      // Handle name lock logic for next file
      const nextName = state.isNameLocked ? state.productName : '';

      return { 
        files: updatedFiles, 
        currentFileIndex: nextIndex,
        productName: nextName
      };
    });
  },
  clearFiles: () => {
    const { files } = get();
    // Revoke object URLs to avoid memory leaks
    files.forEach(f => URL.revokeObjectURL(f.url));
    set({ files: [], currentFileIndex: -1 });
  },

  // Selections
  selections: {
    category: '',
    style: '',
    detail: '00', // Default basic
    material: '',
    heelHeight: '',
    heelShape: '',
    color: '',
  },
  productName: '',
  isNameLocked: false,

  setSelection: (key, value) => 
    set((state) => ({ selections: { ...state.selections, [key]: value } })),
  setProductName: (name) => set({ productName: name }),
  toggleNameLock: () => set((state) => ({ isNameLocked: !state.isNameLocked })),
  resetSelections: () => set({ 
    selections: {
        category: '',
        style: '',
        detail: '00',
        material: '',
        heelHeight: '',
        heelShape: '',
        color: '',
    },
    productName: '' 
  }),
}));