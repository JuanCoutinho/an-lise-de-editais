import React from 'react';
import { FilterState, SaleRecord } from '../types';
import { getUniqueValues } from '../services/utils';
import { X, Calendar as CalendarIcon } from 'lucide-react';
import { SearchableSelect } from './SearchableSelect';

interface FiltersProps {
  data: SaleRecord[];
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

// Custom Date Picker Trigger with improved click handling
const DateInput = ({ label, value, onChange }: { label: string, value: string, onChange: (val: string) => void }) => {
  const inputRef = React.useRef<HTMLInputElement>(null);
  
  return (
    <div className="mb-4">
      <label className="block text-xs font-semibold text-corp-text-sec uppercase tracking-wider mb-2">{label}</label>
      <div 
        className="relative group cursor-pointer"
        onClick={() => {
            // Force picker to show
            if (inputRef.current && 'showPicker' in inputRef.current) {
                (inputRef.current as any).showPicker();
            } else {
                inputRef.current?.focus();
            }
        }}
      >
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
          <CalendarIcon size={16} className="text-corp-primary group-hover:scale-110 transition-transform" />
        </div>
        <input
          ref={inputRef}
          type="date"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="
            relative w-full pl-10 pr-3 py-2.5 bg-white border border-corp-border rounded-lg text-sm text-corp-dark
            shadow-sm transition-all duration-200
            focus:outline-none focus:ring-1 focus:ring-corp-primary focus:border-corp-primary
            hover:border-corp-primary cursor-pointer
            uppercase tracking-wide
            [color-scheme:light]
          "
        />
      </div>
    </div>
  );
};

export const Filters: React.FC<FiltersProps> = ({ data, filters, setFilters, isOpen, setIsOpen }) => {
  const handleChange = (key: keyof FilterState, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      startDate: '',
      endDate: '',
      portal: '',
      uf: '',
      tipoObjeto: '',
      status: '',
      atendeAtestado: ''
    });
  };

  // Extract unique values for dropdowns
  const portals = React.useMemo(() => getUniqueValues(data, 'Portal'), [data]);
  const ufs = React.useMemo(() => getUniqueValues(data, 'UF'), [data]);
  const objetos = React.useMemo(() => getUniqueValues(data, 'Tipo_Objeto'), [data]);
  const statusList = React.useMemo(() => getUniqueValues(data, 'FASE_STATUS'), [data]);
  const atestadoList = React.useMemo(() => getUniqueValues(data, 'Nosso_Atestado_Cat_Atende'), [data]);

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-corp-dark/40 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      <aside 
        className={`
          fixed md:sticky top-0 left-0 h-screen 
          w-80 bg-white border-r border-corp-border
          z-50 transform transition-transform duration-300 ease-in-out overflow-y-auto custom-scrollbar
          ${isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'}
          md:block
        `}
      >
        <div className="p-6">
          <div className="flex justify-between items-center md:hidden mb-8">
            <h2 className="text-xl font-bold text-corp-dark tracking-tight">Filtros</h2>
            <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-corp-primary transition-colors">
              <X size={24} />
            </button>
          </div>

          <div className="mb-8 hidden md:block">
            <h2 className="text-sm font-bold text-corp-dark uppercase tracking-widest border-b border-gray-100 pb-4">
              Configuração de Busca
            </h2>
          </div>

          <div className="space-y-6">
             {/* Period Section */}
             <div className="bg-corp-bg/50 p-4 rounded-xl border border-corp-border/50">
                <h3 className="text-xs font-bold text-corp-primary mb-4 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-corp-primary"></span>
                  PERÍODO
                </h3>
                <DateInput 
                    label="De" 
                    value={filters.startDate} 
                    onChange={(val) => handleChange('startDate', val)} 
                />
                <DateInput 
                    label="Até" 
                    value={filters.endDate} 
                    onChange={(val) => handleChange('endDate', val)} 
                />
             </div>

             {/* Dimensions Section */}
             <div>
                <h3 className="text-xs font-bold text-corp-primary mb-4 px-1 flex items-center gap-2">
                   <span className="w-1.5 h-1.5 rounded-full bg-corp-primary"></span>
                   DIMENSÕES
                </h3>
                
                <SearchableSelect 
                  label="Portal" 
                  options={portals} 
                  value={filters.portal} 
                  onChange={(val) => handleChange('portal', val)} 
                  placeholder="Selecione o Portal..."
                />

                <SearchableSelect 
                  label="UF (Estado)" 
                  options={ufs} 
                  value={filters.uf} 
                  onChange={(val) => handleChange('uf', val)}
                  placeholder="Selecione o Estado..."
                />

                <SearchableSelect 
                  label="Tipo de Objeto" 
                  options={objetos} 
                  value={filters.tipoObjeto} 
                  onChange={(val) => handleChange('tipoObjeto', val)}
                  placeholder="Selecione o Tipo..."
                />

                <SearchableSelect 
                  label="Status / Fase" 
                  options={statusList} 
                  value={filters.status} 
                  onChange={(val) => handleChange('status', val)}
                  placeholder="Selecione a Fase..."
                />

                <SearchableSelect 
                  label="Atestado Atende?" 
                  options={atestadoList} 
                  value={filters.atendeAtestado} 
                  onChange={(val) => handleChange('atendeAtestado', val)}
                  placeholder="Status do Atestado..."
                />
             </div>
          </div>

          <button
            onClick={clearFilters}
            className="w-full mt-8 py-3 text-sm text-corp-text-sec hover:text-corp-primary border border-dashed border-gray-300 rounded-lg hover:border-corp-primary hover:bg-blue-50 transition-all font-medium flex items-center justify-center gap-2"
          >
            <X size={14} />
            Limpar Todos os Filtros
          </button>
        </div>
      </aside>
    </>
  );
};