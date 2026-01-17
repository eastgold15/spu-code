import React from 'react';
import { Check } from 'lucide-react';
import { DictionaryItem } from '../types';

interface TagInputProps {
  label: string;
  items: DictionaryItem[];
  value: string;
  onChange: (val: string) => void;
}

export const TagInput: React.FC<TagInputProps> = ({ label, items, value, onChange }) => {
  return (
    <div className="mb-4">
      <h3 className="text-xs font-bold text-ui-500 uppercase tracking-wider mb-2 select-none">{label}</h3>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => {
          const isSelected = value === item.value;
          return (
            <button
              key={item.value}
              onClick={() => onChange(item.value)}
              className={`
                group relative px-3 py-1.5 text-xs font-medium rounded-md border transition-all duration-150 ease-in-out
                ${isSelected 
                  ? 'bg-brand-600 border-brand-600 text-white shadow-sm' 
                  : 'bg-white border-ui-200 text-ui-700 hover:border-brand-500 hover:text-brand-600'
                }
              `}
            >
              <div className="flex items-center gap-1.5">
                <span>{item.label}</span>
                <span className={`text-[10px] opacity-70 ${isSelected ? 'text-white' : 'text-ui-400 group-hover:text-brand-500'}`}>
                  {item.value}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
