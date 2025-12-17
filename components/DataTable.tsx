import React, { useState, useEffect, useMemo } from 'react';
import { SaleRecord } from '../types';
import { formatCurrency } from '../services/utils';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Search, Filter, ChevronDown, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface DataTableProps {
  data: SaleRecord[];
}

export const DataTable: React.FC<DataTableProps> = ({ data }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // Local state for column filters
  const [filters, setFilters] = useState({
    edital: '',
    data: '',
    portal: '',
    localidade: '',
    objeto: '',
    status: '',
    atestado: '', // New filter
    valor: ''
  });

  // Extract unique values for dropdowns based on current data
  const uniquePortals = useMemo(() => Array.from(new Set(data.map(d => d.Portal))).filter(Boolean).sort(), [data]);
  const uniqueUFs = useMemo(() => Array.from(new Set(data.map(d => d.UF))).filter(Boolean).sort(), [data]);
  const uniqueTipos = useMemo(() => Array.from(new Set(data.map(d => d.Tipo_Objeto))).filter(Boolean).sort(), [data]);
  const uniqueStatus = useMemo(() => Array.from(new Set(data.map(d => d.FASE_STATUS))).filter(Boolean).sort(), [data]);
  const uniqueAtestados = useMemo(() => Array.from(new Set(data.map(d => d.Nosso_Atestado_Cat_Atende))).filter(Boolean).sort(), [data]);

  // Reset pagination when data or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [data.length, rowsPerPage, filters]);

  // Filter Logic
  const filteredData = useMemo(() => {
    return data.filter(row => {
      // Helper for safe string conversion
      const safeStr = (val: any) => String(val || '').toLowerCase();

      // Text Matches
      const matchEdital = safeStr(row.Numero_Edital).includes(safeStr(filters.edital)) || 
                          safeStr(row.UASG).includes(safeStr(filters.edital));
      const matchData = safeStr(row.Data).includes(safeStr(filters.data));
      
      // Dropdown Matches (Exact or partial if empty)
      const matchPortal = filters.portal === '' || row.Portal === filters.portal;
      const matchLocal = filters.localidade === '' || row.UF === filters.localidade;
      const matchObjeto = filters.objeto === '' || row.Tipo_Objeto === filters.objeto;
      const matchStatus = filters.status === '' || row.FASE_STATUS === filters.status;
      const matchAtestado = filters.atestado === '' || row.Nosso_Atestado_Cat_Atende === filters.atestado;
      
      // Simple value check (contains)
      const matchValor = filters.valor === '' ? true : String(row.Valor_Global || '').includes(filters.valor);

      return matchEdital && matchData && matchPortal && matchLocal && matchObjeto && matchStatus && matchAtestado && matchValor;
    });
  }, [data, filters]);

  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const currentData = filteredData.slice(startIndex, startIndex + rowsPerPage);

  const handleFilterChange = (key: keyof typeof filters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  // Helper for input styles
  const InputHeader = ({ placeholder, value, onChange }: { placeholder: string, value: string, onChange: (val: string) => void }) => (
    <div className="mt-2 relative group">
        <input 
            type="text" 
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full px-2 py-1.5 pl-7 text-[10px] sm:text-xs border border-gray-200 rounded-md focus:outline-none focus:border-corp-primary focus:ring-1 focus:ring-corp-primary bg-white/80 placeholder-gray-400 font-normal transition-all hover:bg-white"
        />
        <Filter size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-corp-primary transition-colors" />
    </div>
  );

  const SelectHeader = ({ value, onChange, options, placeholder }: { value: string, onChange: (val: string) => void, options: string[], placeholder: string }) => (
    <div className="mt-2 relative group">
        <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full px-2 py-1.5 text-[10px] sm:text-xs border border-gray-200 rounded-md focus:outline-none focus:border-corp-primary focus:ring-1 focus:ring-corp-primary bg-white/80 font-normal transition-all hover:bg-white appearance-none cursor-pointer text-gray-600"
        >
            <option value="">{placeholder}</option>
            {options.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
            ))}
        </select>
        <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
    </div>
  );

  return (
    <div className="bg-white rounded-2xl shadow-card border border-corp-border overflow-hidden mb-8 flex flex-col">
      <div className="p-6 border-b border-corp-border flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
           <h3 className="text-lg font-bold text-corp-dark tracking-tight">Detalhamento Operacional</h3>
           <p className="text-sm text-corp-text-sec mt-1">Visão granular com filtros dinâmicos</p>
        </div>
        <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-3 py-1 bg-blue-50 rounded-full text-corp-primary border border-blue-100">
            {filteredData.length} registros filtrados
            </span>
        </div>
      </div>
      
      <div className="overflow-x-auto custom-scrollbar pb-2">
        <table className="w-full text-left text-sm min-w-[1200px]">
          <thead className="bg-gray-50 text-corp-text-sec font-bold uppercase text-xs tracking-wider border-b border-gray-200">
            <tr>
              <th className="px-6 py-4 min-w-[140px] align-top">
                <div className="mb-1">Edital / UASG</div>
                <InputHeader placeholder="Filtrar nº..." value={filters.edital} onChange={v => handleFilterChange('edital', v)} />
              </th>
              <th className="px-6 py-4 min-w-[140px] align-top">
                 <div className="mb-1">Data</div>
                 <InputHeader placeholder="dd/mm/aaaa" value={filters.data} onChange={v => handleFilterChange('data', v)} />
              </th>
              <th className="px-6 py-4 min-w-[150px] align-top">
                 <div className="mb-1">Portal</div>
                 <SelectHeader placeholder="Todos" value={filters.portal} onChange={v => handleFilterChange('portal', v)} options={uniquePortals} />
              </th>
              <th className="px-6 py-4 min-w-[100px] align-top">
                 <div className="mb-1">Localidade</div>
                 <SelectHeader placeholder="UF" value={filters.localidade} onChange={v => handleFilterChange('localidade', v)} options={uniqueUFs} />
              </th>
              <th className="px-6 py-4 w-[25%] min-w-[250px] align-top">
                 <div className="mb-1">Objeto da Licitação</div>
                 <SelectHeader placeholder="Filtrar Categoria..." value={filters.objeto} onChange={v => handleFilterChange('objeto', v)} options={uniqueTipos} />
              </th>
              <th className="px-6 py-4 min-w-[120px] align-top">
                 <div className="mb-1">Atestado</div>
                 <SelectHeader placeholder="Status..." value={filters.atestado} onChange={v => handleFilterChange('atestado', v)} options={uniqueAtestados} />
              </th>
              <th className="px-6 py-4 min-w-[130px] align-top">
                 <div className="mb-1">Status</div>
                 <SelectHeader placeholder="Fase..." value={filters.status} onChange={v => handleFilterChange('status', v)} options={uniqueStatus} />
              </th>
              <th className="px-6 py-4 min-w-[120px] align-top text-right">
                 <div className="mb-1 text-right">Valor Global</div>
                 {/* Simple numeric filter string match for now */}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {currentData.map((row, idx) => {
              return (
                <tr key={idx} className="hover:bg-blue-50/30 transition-colors group relative">
                  <td className="px-6 py-4 align-top">
                      <div className="font-bold text-corp-primary text-xs sm:text-sm">{row.Numero_Edital}</div>
                      <div className="text-[10px] sm:text-xs text-gray-400 font-mono mt-1 bg-gray-100 inline-block px-1.5 rounded border border-gray-200">
                          {row.UASG || 'N/A'}
                      </div>
                  </td>
                  <td className="px-6 py-4 text-corp-dark align-top">
                      <div className="text-xs sm:text-sm font-medium">
                          {row.Data}
                      </div>
                      <div className="text-[10px] text-gray-400 mt-0.5">{row.Horario}</div>
                  </td>
                  <td className="px-6 py-4 align-top">
                     <div className="text-xs font-medium text-gray-700 bg-white border border-gray-200 px-2 py-1 rounded-md inline-block shadow-sm">
                      {row.Portal}
                     </div>
                  </td>
                  <td className="px-6 py-4 align-top">
                    <div className="font-bold text-corp-dark text-xs sm:text-sm">{row.UF}</div>
                    <div className="text-xs text-gray-500 truncate max-w-[120px]" title={row.Municipio_Orgao}>{row.Municipio_Orgao}</div>
                  </td>
                  <td className="px-6 py-4 align-top">
                      <div className="relative">
                          <div className="text-xs sm:text-sm text-corp-dark leading-relaxed transition-all duration-300 line-clamp-1 group-hover:line-clamp-none group-hover:z-10 group-hover:absolute group-hover:bg-white group-hover:shadow-float group-hover:p-3 group-hover:rounded-lg group-hover:border group-hover:border-blue-100 group-hover:left-[-10px] group-hover:top-[-10px] group-hover:min-w-[300px] group-hover:max-w-[400px]">
                              <span className="font-semibold block text-[10px] text-corp-accent mb-1 uppercase tracking-wider">{row.Tipo_Objeto}</span>
                              {row.Objeto}
                          </div>
                          <div className="text-xs sm:text-sm text-transparent line-clamp-1 select-none" aria-hidden="true">
                              <span className="block text-[10px] mb-1">.</span>
                              {row.Objeto}
                          </div>
                      </div>
                  </td>
                  <td className="px-6 py-4 align-top">
                      {row.Nosso_Atestado_Cat_Atende ? (
                          <div className={`flex items-center gap-1.5 text-xs font-semibold ${
                              row.Nosso_Atestado_Cat_Atende.toLowerCase().includes('sim') ? 'text-green-600' : 
                              row.Nosso_Atestado_Cat_Atende.toLowerCase().includes('não') ? 'text-red-500' : 'text-amber-500'
                          }`}>
                              {row.Nosso_Atestado_Cat_Atende.toLowerCase().includes('sim') ? <CheckCircle size={14} /> : 
                               row.Nosso_Atestado_Cat_Atende.toLowerCase().includes('não') ? <XCircle size={14} /> : <AlertCircle size={14} />}
                              {row.Nosso_Atestado_Cat_Atende}
                          </div>
                      ) : (
                          <span className="text-gray-300">-</span>
                      )}
                  </td>
                  <td className="px-6 py-4 align-top">
                      <span className={`
                          inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border
                          ${String(row.FASE_STATUS).toUpperCase().includes('ABERTO') ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-100 text-gray-600 border-gray-200'}
                      `}>
                          {row.FASE_STATUS}
                      </span>
                  </td>
                  <td className="px-6 py-4 font-bold text-corp-dark whitespace-nowrap tabular-nums text-right text-xs sm:text-sm align-top">
                      {formatCurrency(row.Valor_Global)}
                  </td>
                </tr>
              );
            })}
            {currentData.length === 0 && (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-gray-400 bg-gray-50/50">
                   <div className="flex flex-col items-center justify-center gap-2">
                      <Search size={24} className="opacity-20" />
                      <p>Nenhum registro encontrado para os filtros aplicados.</p>
                   </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gray-50 mt-auto">
        <div className="flex items-center gap-3 text-sm text-gray-600">
          <span className="text-xs font-medium uppercase tracking-wide text-gray-400">Linhas por página:</span>
          <select 
            value={rowsPerPage} 
            onChange={(e) => setRowsPerPage(Number(e.target.value))}
            className="border border-gray-300 rounded-md p-1 pl-2 pr-6 bg-white text-corp-dark focus:outline-none focus:border-corp-primary text-xs cursor-pointer hover:border-corp-primary transition-colors"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 mr-3">
              Página <span className="font-bold text-corp-dark">{currentPage}</span> de {totalPages}
            </span>
            
            <div className="flex items-center bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
              <button
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className="p-2 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed border-r border-gray-200 text-gray-600 transition-colors"
                title="Primeira página"
              >
                <ChevronsLeft size={16} />
              </button>
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed border-r border-gray-200 text-gray-600 transition-colors"
                title="Página anterior"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed border-r border-gray-200 text-gray-600 transition-colors"
                title="Próxima página"
              >
                <ChevronRight size={16} />
              </button>
              <button
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages}
                className="p-2 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed text-gray-600 transition-colors"
                title="Última página"
              >
                <ChevronsRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};