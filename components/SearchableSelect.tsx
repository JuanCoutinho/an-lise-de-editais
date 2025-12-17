import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, Check } from 'lucide-react';

interface SearchableSelectProps {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  label,
  options,
  value,
  onChange,
  placeholder = "Selecione..."
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fecha o dropdown se clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = options.filter(opt => 
    opt.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="mb-5 relative" ref={dropdownRef}>
      <label className="block text-xs font-semibold text-corp-text-sec uppercase tracking-wider mb-2">
        {label}
      </label>
      
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`
          w-full px-4 py-3 bg-white border rounded-lg cursor-pointer flex items-center justify-between
          transition-all duration-200 shadow-sm hover:border-corp-primary
          ${isOpen ? 'border-corp-primary ring-1 ring-corp-primary' : 'border-corp-border'}
        `}
      >
        <span className={`text-sm truncate ${!value ? 'text-gray-400' : 'text-corp-dark font-medium'}`}>
          {value || placeholder}
        </span>
        <ChevronDown size={16} className={`text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-gray-100 rounded-lg shadow-float overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          
          {/* Barra de Busca */}
          <div className="p-2 border-b border-gray-100 bg-gray-50">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-corp-primary placeholder-gray-400 bg-white"
                placeholder="Buscar..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                autoFocus
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>

          {/* Lista de Opções */}
          <div className="max-h-60 overflow-y-auto custom-scrollbar">
            <div 
              onClick={() => { onChange(''); setIsOpen(false); }}
              className="px-4 py-2.5 text-sm text-gray-500 hover:bg-gray-50 cursor-pointer border-b border-gray-50"
            >
              Todos
            </div>
            
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => (
                <div
                  key={opt}
                  onClick={() => { onChange(opt); setIsOpen(false); }}
                  className={`
                    px-4 py-2.5 text-sm cursor-pointer flex items-center justify-between
                    hover:bg-blue-50 transition-colors
                    ${value === opt ? 'bg-blue-50 text-corp-primary font-medium' : 'text-gray-700'}
                  `}
                >
                  {opt}
                  {value === opt && <Check size={14} />}
                </div>
              ))
            ) : (
              <div className="px-4 py-3 text-sm text-gray-400 text-center italic">
                Nenhuma opção encontrada
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};