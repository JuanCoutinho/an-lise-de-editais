import React from 'react';
import { KPIStats } from '../types';
import { formatCurrency } from '../services/utils';
import { DollarSign, FileText, Globe, Scale } from 'lucide-react';

interface KPICardsProps {
  stats: KPIStats;
}

const Card = ({ title, value, icon: Icon, subtext }: { title: string, value: string, icon: any, subtext?: string }) => (
  <div className="bg-white p-6 rounded-2xl shadow-card border border-corp-border flex flex-col justify-between hover:translate-y-[-2px] hover:shadow-lg transition-all duration-300 h-full relative overflow-hidden group">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-blue-50 text-corp-primary rounded-xl group-hover:bg-corp-primary group-hover:text-white transition-colors duration-300">
        <Icon size={24} strokeWidth={1.5} />
      </div>
      {subtext && (
        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
          {subtext}
        </span>
      )}
    </div>
    
    <div>
      <p className="text-xs font-bold text-corp-text-sec uppercase tracking-widest mb-1">{title}</p>
      <h3 
        className="text-2xl lg:text-3xl font-bold text-corp-dark tracking-tight leading-none truncate" 
        title={value} // Tooltip for full value if truncated
      >
        {value}
      </h3>
    </div>
  </div>
);

export const KPICards: React.FC<KPICardsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <Card 
        title="Valor Total" 
        value={formatCurrency(stats.totalValue)} 
        icon={DollarSign}
        subtext="Estimado"
      />
      <Card 
        title="Oportunidades" 
        value={stats.totalCount.toLocaleString()} 
        icon={FileText}
        subtext="Capturados"
      />
      <Card 
        title="Ticket Médio" 
        value={formatCurrency(stats.averageTicket)} 
        icon={Scale}
        subtext="Por Edital"
      />
      <Card 
        title="Abrangência" 
        value={stats.uniquePortals.toLocaleString()} 
        icon={Globe}
        subtext="Portais"
      />
    </div>
  );
};