import React from 'react';
import { HistoryItem, SaleRecord } from '../types';
import { formatCurrency } from '../services/utils';
import { FileSpreadsheet, Eye, Trash2, Calendar, Database } from 'lucide-react';

interface HistoryProps {
  history: HistoryItem[];
  onLoad: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
}

export const History: React.FC<HistoryProps> = ({ history, onLoad, onDelete }) => {
  return (
    <div className="p-8 max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-corp-dark">Histórico de Análises</h2>
        <p className="text-sm text-gray-500 mt-1">Recupere ou gerencie análises enviadas anteriormente.</p>
      </div>

      {history.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                <HistoryItemIcon size={32} />
            </div>
            <p className="text-gray-500 font-medium">Nenhum histórico encontrado.</p>
            <p className="text-xs text-gray-400 mt-1">Realize uma nova análise para começar.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {history.map((item) => (
            <div key={item.id} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row items-center justify-between gap-4">
              
              <div className="flex items-center gap-4 w-full md:w-auto">
                <div className="p-3 bg-blue-50 text-corp-primary rounded-lg">
                    <FileSpreadsheet size={24} />
                </div>
                <div>
                    <h3 className="font-bold text-corp-dark text-sm">{item.fileName}</h3>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                        <span className="flex items-center gap-1"><Calendar size={12} /> {item.date}</span>
                        <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                        <span className="flex items-center gap-1"><Database size={12} /> {item.recordCount} registros</span>
                    </div>
                </div>
              </div>

              <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-gray-100 pt-4 md:pt-0">
                 <div className="text-right">
                    <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Valor Total</p>
                    <p className="text-corp-dark font-bold text-sm">{formatCurrency(item.totalValue)}</p>
                 </div>

                 <div className="flex items-center gap-2">
                    <button 
                        onClick={() => onLoad(item)}
                        className="p-2 text-corp-primary hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium"
                        title="Visualizar Dashboard"
                    >
                        <Eye size={18} />
                        <span className="md:hidden">Abrir</span>
                    </button>
                    <div className="w-px h-6 bg-gray-200 hidden md:block"></div>
                    <button 
                        onClick={() => onDelete(item.id)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Excluir do Histórico"
                    >
                        <Trash2 size={18} />
                    </button>
                 </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const HistoryItemIcon = ({size}: {size: number}) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v5h5"/><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/><path d="M12 7v5l4 2"/></svg>
);