export type AttributeKey = 
  | 'category' 
  | 'style' 
  | 'detail' 
  | 'material' 
  | 'heelHeight' 
  | 'heelShape' 
  | 'color';

export type DictionaryItem = {
  label: string;
  value: string;
};

export type Dictionary = Record<AttributeKey, DictionaryItem[]>;

export interface FileItem {
  id: string;
  name: string;
  url: string; // Object URL for preview
  status: 'pending' | 'processed';
  processedName?: string;
}

export interface AppState {
  // Dictionary State
  dictionary: Dictionary;
  updateDictionary: (key: AttributeKey, items: DictionaryItem[]) => void;
  resetDictionary: () => void;

  // Workflow State
  files: FileItem[];
  currentFileIndex: number;
  addFiles: (files: File[]) => void;
  selectFile: (index: number) => void;
  processCurrentFile: (newName: string) => void;
  clearFiles: () => void;

  // Selection State (Persisted)
  selections: Record<AttributeKey, string>;
  productName: string;
  isNameLocked: boolean;
  
  // Actions
  setSelection: (key: AttributeKey, value: string) => void;
  setProductName: (name: string) => void;
  toggleNameLock: () => void;
  resetSelections: () => void;
}