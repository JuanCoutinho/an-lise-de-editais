import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  Treemap
} from 'recharts';
import { SaleRecord, FilterState } from '../types';
import { formatCurrency, parseDate } from '../services/utils';
import { LayoutGrid, BarChart3 } from 'lucide-react';
import { SearchableSelect } from './SearchableSelect';

interface ChartsProps {
  data: SaleRecord[];
  onFilterChange: (key: keyof FilterState, value: string) => void;
}

const COLORS = [
  '#005CA9', // Blue
  '#EF4444', // Red
  '#F59E0B', // Amber
  '#10B981', // Emerald
  '#8B5CF6', // Violet
  '#EC4899', // Pink
  '#6366F1', // Indigo
  '#14B8A6', // Teal
  '#F97316', // Orange
  '#84CC16', // Lime
];

const CustomTooltip = ({ active, payload, label, isCurrency = true }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border border-corp-border shadow-float rounded-lg text-sm z-50 min-w-[150px]">
          <p className="font-semibold text-corp-dark mb-1">{label || payload[0].payload.name}</p>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-corp-primary"></span>
            <p className="text-corp-primary font-bold text-lg">
              {isCurrency ? formatCurrency(payload[0].value) : payload[0].value.toLocaleString()}
            </p>
          </div>
          <p className="text-xs text-gray-400 mt-2 border-t pt-2">Clique para filtrar</p>
        </div>
      );
    }
    return null;
};

// Colorful Content for Treemap
const CustomizedContent = (props: any) => {
    const { root, depth, x, y, width, height, index, payload, colors, rank, name, value } = props;
    
    // Colorful generation
    const fill = COLORS[index % COLORS.length];
    const txt = '#fff';
  
    return (
      <g>
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          style={{
            fill: fill,
            stroke: '#fff',
            strokeWidth: 2 / (depth + 1e-10),
            strokeOpacity: 1 / (depth + 1e-10),
          }}
        />
        {width > 30 && height > 30 && (
          <text x={x + width / 2} y={y + height / 2 + 5} textAnchor="middle" fill={txt} fontSize={10} fontWeight="bold" style={{textShadow: '0px 1px 2px rgba(0,0,0,0.3)'}}>
            {name}
          </text>
        )}
      </g>
    );
};

export const Charts: React.FC<ChartsProps> = ({ data, onFilterChange }) => {
  const [stateView, setStateView] = useState<'bar' | 'block'>('bar');

  // Aggregate Data Logic
  const aggregateBy = (key: keyof SaleRecord, valueKey: keyof SaleRecord = 'Valor_Global', count = false) => {
    const agg: Record<string, number> = {};
    data.forEach(item => {
      const group = String(item[key]);
      const val = count ? 1 : Number(item[valueKey] || 0);
      agg[group] = (agg[group] || 0) + val;
    });
    return Object.entries(agg)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  };

  const aggregateByMonth = () => {
    const agg: Record<string, number> = {};
    data.forEach(item => {
        try {
            const date = parseDate(item.Data);
            const monthKey = `${date.getMonth() + 1}`.padStart(2, '0') + '/' + date.getFullYear();
            agg[monthKey] = (agg[monthKey] || 0) + (item.Valor_Global || 0);
        } catch (e) {}
    });
    return Object.entries(agg)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => {
          const [ma, ya] = a.name.split('/').map(Number);
          const [mb, yb] = b.name.split('/').map(Number);
          return (ya - yb) || (ma - mb);
      });
  };

  const revenueByMonth = aggregateByMonth();
  const revenueByUF = aggregateBy('UF'); // Full list for Map/Blocks
  const top10UF = revenueByUF.slice(0, 10);
  
  const countByTipo = aggregateBy('Tipo_Objeto', 'Valor_Global', true);
  const byPortal = aggregateBy('Portal', 'Valor_Global', true);

  // Portal View Logic
  const topPortals = byPortal.slice(0, 5);
  const allPortalNames = byPortal.map(p => p.name);

  return (
    <>
      {/* First Row: Value & Portal */}
      <div id="charts-row-1" className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        
        {/* Value by Month */}
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-card border border-corp-border hover:shadow-lg transition-shadow duration-300">
          <h3 className="text-lg font-bold text-corp-dark mb-1 tracking-tight">Valor Global Estimado</h3>
          <p className="text-sm text-corp-text-sec mb-6">Evolução mensal financeira</p>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueByMonth} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{fontSize: 11, fill: '#64748b'}} axisLine={false} tickLine={false} dy={10} />
                <YAxis tickFormatter={(val) => `${(val/1000000).toFixed(1)}M`} tick={{fontSize: 11, fill: '#64748b'}} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{fill: '#f8fafc'}} />
                <Bar 
                  dataKey="value" 
                  fill="#005CA9" 
                  radius={[4, 4, 0, 0]} 
                  barSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Portal - Top 5 + Search Button */}
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-card border border-corp-border hover:shadow-lg transition-shadow duration-300 flex flex-col">
          <h3 className="text-lg font-bold text-corp-dark mb-1 tracking-tight">Volume por Portal</h3>
          <p className="text-sm text-corp-text-sec mb-4">Selecione um portal para filtrar</p>
          
          <div className="flex-1 flex flex-col gap-3 mb-4 h-full overflow-hidden">
            {topPortals.map((portal, index) => (
              <div 
                key={portal.name}
                onClick={() => onFilterChange('portal', portal.name)}
                className="group flex items-center justify-between p-3 rounded-lg hover:bg-blue-50 cursor-pointer border border-transparent hover:border-blue-100 transition-all duration-200"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <span className={`
                      flex-shrink-0 w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold
                      ${index < 3 ? 'bg-corp-primary text-white' : 'bg-gray-100 text-gray-500'}
                  `}>
                      {index + 1}
                  </span>
                  <span className="text-sm font-medium text-corp-dark group-hover:text-corp-primary truncate" title={portal.name}>
                      {portal.name}
                  </span>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="w-16 sm:w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden hidden sm:block">
                      <div 
                          className="h-full bg-corp-primary rounded-full transition-all duration-500"
                          style={{ width: `${(portal.value / topPortals[0].value) * 100}%` }}
                      />
                  </div>
                  <span className="text-xs font-bold text-corp-text-sec group-hover:text-corp-primary min-w-[20px] text-right">
                      {portal.value}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-gray-100 mt-auto">
              <SearchableSelect 
                  label="Buscar outros portais"
                  options={allPortalNames}
                  value="" 
                  onChange={(val) => val && onFilterChange('portal', val)}
                  placeholder="Ver todos..."
              />
          </div>
        </div>
      </div>

      {/* Second Row: Geography & Object Type */}
      <div id="charts-row-2" className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        
        {/* Top States - Multi View */}
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-card border border-corp-border hover:shadow-lg transition-shadow duration-300">
          <div className="flex items-start justify-between mb-6">
              <div>
                  <h3 className="text-lg font-bold text-corp-dark mb-1 tracking-tight">Geografia da Demanda</h3>
                  <p className="text-sm text-corp-text-sec">Distribuição por Estado</p>
              </div>
              <div className="flex bg-gray-100 p-1 rounded-lg">
                  <button 
                      onClick={() => setStateView('bar')}
                      className={`p-1.5 rounded-md transition-all ${stateView === 'bar' ? 'bg-white shadow text-corp-primary' : 'text-gray-400 hover:text-gray-600'}`}
                      title="Ranking"
                  >
                      <BarChart3 size={16} />
                  </button>
                  <button 
                      onClick={() => setStateView('block')}
                      className={`p-1.5 rounded-md transition-all ${stateView === 'block' ? 'bg-white shadow text-corp-primary' : 'text-gray-400 hover:text-gray-600'}`}
                      title="Blocos (Treemap)"
                  >
                      <LayoutGrid size={16} />
                  </button>
              </div>
          </div>
          
          <div className="h-80 relative w-full">
            {stateView === 'bar' && (
              <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={top10UF} layout="vertical" margin={{ top: 0, right: 30, left: 10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" width={30} tick={{fontSize: 12, fontWeight: 600, fill: '#1e293b'}} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} cursor={{fill: '#f8fafc', opacity: 0.5}} />
                      <Bar 
                          dataKey="value" 
                          fill="#1E293B" 
                          radius={[0, 6, 6, 0]} 
                          barSize={24} 
                          onClick={(data) => onFilterChange('uf', data.name)}
                          cursor="pointer"
                          background={{ fill: '#f1f5f9', radius: [0, 6, 6, 0] }}
                      />
                  </BarChart>
              </ResponsiveContainer>
            )}

            {stateView === 'block' && (
              <ResponsiveContainer width="100%" height="100%">
                  <Treemap
                      data={revenueByUF}
                      dataKey="value"
                      aspectRatio={4 / 3}
                      stroke="#fff"
                      fill="#8884d8"
                      content={<CustomizedContent />}
                      onClick={(data) => onFilterChange('uf', data.name)}
                  >
                      <Tooltip content={<CustomTooltip />} />
                  </Treemap>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Qty by Tipo Objeto */}
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-card border border-corp-border hover:shadow-lg transition-shadow duration-300">
          <h3 className="text-lg font-bold text-corp-dark mb-1 tracking-tight">Tipos de Objeto</h3>
          <p className="text-sm text-corp-text-sec mb-6">Contagem por categoria</p>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={countByTipo} margin={{ top: 20, right: 20, left: 20, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{fontSize: 11, fill: '#64748b'}} interval={0} axisLine={false} tickLine={false} angle={-15} textAnchor="end" />
                <YAxis tick={{fontSize: 11, fill: '#64748b'}} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip isCurrency={false} />} cursor={{fill: '#f8fafc'}} />
                <Bar 
                  dataKey="value" 
                  fill="#009CDF" 
                  radius={[6, 6, 0, 0]} 
                  onClick={(data) => onFilterChange('tipoObjeto', data.name)}
                  cursor="pointer"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </>
  );
};