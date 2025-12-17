import React, { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { SaleRecord, FilterState, KPIStats } from '../types';
import { parseDate } from '../services/utils';
import { KPICards } from './KPICards';
import { Filters } from './Filters';
import { Charts } from './Charts';
import { DataTable } from './DataTable';
import { Filter, X, FileSpreadsheet, FileDown, Loader2, LogOut } from 'lucide-react';

interface DashboardProps {
  data: SaleRecord[];
  onReset: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ data, onReset }) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    startDate: '',
    endDate: '',
    portal: '',
    uf: '',
    tipoObjeto: '',
    status: '',
    atendeAtestado: ''
  });

  const handleChartFilter = (key: keyof FilterState, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: prev[key] === value ? '' : value
    }));
  };

  const filteredData = useMemo(() => {
    return data.filter(item => {
      // Date Range Filtering
      if (filters.startDate || filters.endDate) {
        const itemDate = parseDate(item.Data);
        
        if (filters.startDate) {
          const [y, m, d] = filters.startDate.split('-').map(Number);
          const start = new Date(y, m - 1, d);
          if (itemDate < start) return false;
        }
        
        if (filters.endDate) {
          const [y, m, d] = filters.endDate.split('-').map(Number);
          const end = new Date(y, m - 1, d);
          if (itemDate > end) return false;
        }
      }

      // Exact match filters
      if (filters.portal && item.Portal !== filters.portal) return false;
      if (filters.uf && item.UF !== filters.uf) return false;
      if (filters.tipoObjeto && item.Tipo_Objeto !== filters.tipoObjeto) return false;
      if (filters.status && item.FASE_STATUS !== filters.status) return false;
      if (filters.atendeAtestado && item.Nosso_Atestado_Cat_Atende !== filters.atendeAtestado) return false;

      return true;
    });
  }, [data, filters]);

  const kpis: KPIStats = useMemo(() => {
    const totalValue = filteredData.reduce((acc, curr) => acc + (Number(curr.Valor_Global) || 0), 0);
    const totalCount = filteredData.length;
    const uniquePortals = new Set(filteredData.map(d => d.Portal)).size;
    
    return {
      totalValue,
      totalCount,
      averageTicket: totalCount ? totalValue / totalCount : 0,
      uniquePortals
    };
  }, [filteredData]);

  const activeFiltersCount = Object.values(filters).filter(Boolean).length;
  const clearAllFilters = () => {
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

  const handleExportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filteredData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Dados Filtrados");
    XLSX.writeFile(wb, "dashboard_licitacoes.xlsx");
  };

  const handleExportPDF = async () => {
    setIsExportingPdf(true);
    const scrollPos = window.scrollY;

    try {
      // @ts-ignore
      const html2canvas = window.html2canvas;
      // @ts-ignore
      const jspdf = window.jspdf;

      if (!html2canvas || !jspdf) {
        alert("Bibliotecas de PDF ainda estão carregando. Tente novamente em instantes.");
        setIsExportingPdf(false);
        return;
      }

      window.scrollTo(0, 0);
      await new Promise(resolve => setTimeout(resolve, 800));

      const jsPDF = jspdf.jsPDF || jspdf; 
      const pdf = new jsPDF('l', 'pt', 'a4'); // Landscape
      
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight(); // ~595pt
      const margin = 20;
      const contentWidth = pageWidth - (margin * 2);

      const captureElement = async (elementId: string) => {
          const element = document.getElementById(elementId);
          if (!element) return null;

          const canvas = await html2canvas(element, {
              scale: 2,
              useCORS: true,
              logging: false,
              backgroundColor: '#f8fafc',
              windowWidth: Math.max(document.documentElement.scrollWidth, 1280) 
          });
          return canvas.toDataURL('image/png');
      };

      const addSectionToPdf = (imgData: string | null, yOffset: number) => {
          if (!imgData) return yOffset;
          
          const imgProps = pdf.getImageProperties(imgData);
          const pdfImgHeight = (imgProps.height * contentWidth) / imgProps.width;
          
          if (yOffset + pdfImgHeight > pageHeight - margin) {
             pdf.addPage();
             return margin + pdfImgHeight + 15; 
          }
          
          pdf.addImage(imgData, 'PNG', margin, yOffset, contentWidth, pdfImgHeight);
          return yOffset + pdfImgHeight + 15;
      };

      const headerImg = await captureElement('section-header');
      const kpiImg = await captureElement('section-kpi');
      const chartsRow1Img = await captureElement('charts-row-1');
      const chartsRow2Img = await captureElement('charts-row-2');
      const tableImg = await captureElement('section-table');
      const footerImg = await captureElement('section-footer');

      // PÁGINA 1
      let currentY = margin;
      currentY = addSectionToPdf(headerImg, currentY);
      currentY = addSectionToPdf(kpiImg, currentY);
      currentY = addSectionToPdf(chartsRow1Img, currentY);

      // PÁGINA 2
      pdf.addPage();
      currentY = margin;
      
      // Repete Header
      if(headerImg) {
        const hHeight = pdf.getImageProperties(headerImg).height * contentWidth / pdf.getImageProperties(headerImg).width;
        pdf.addImage(headerImg, 'PNG', margin, margin, contentWidth, hHeight);
        currentY = margin + hHeight + 20;
      }

      if (chartsRow2Img) {
          const imgProps = pdf.getImageProperties(chartsRow2Img);
          const h = (imgProps.height * contentWidth) / imgProps.width;
          pdf.addImage(chartsRow2Img, 'PNG', margin, currentY, contentWidth, h);
          currentY += h + 15;
      }

      if (tableImg) {
          const imgProps = pdf.getImageProperties(tableImg);
          const h = (imgProps.height * contentWidth) / imgProps.width;
          if (currentY + h > pageHeight - margin) {
              pdf.addPage();
              currentY = margin;
              pdf.addImage(tableImg, 'PNG', margin, currentY, contentWidth, h);
              currentY += h + 15;
          } else {
              pdf.addImage(tableImg, 'PNG', margin, currentY, contentWidth, h);
              currentY += h + 15;
          }
      }

      addSectionToPdf(footerImg, currentY);
      pdf.save('dashboard_apresentacao.pdf');

    } catch (err) {
      console.error("Erro ao gerar PDF", err);
      alert("Houve um erro ao processar o PDF. Tente novamente.");
    } finally {
      window.scrollTo(0, scrollPos);
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="flex bg-corp-bg font-sans h-full">
      <Filters 
        data={data} 
        filters={filters} 
        setFilters={setFilters} 
        isOpen={isFilterOpen}
        setIsOpen={setIsFilterOpen}
      />
      
      <main className="flex-1 p-6 md:p-10 md:ml-0 overflow-x-hidden" id="dashboard-content">
        
        <div id="section-header">
            <header className="flex flex-col xl:flex-row xl:justify-between xl:items-center mb-6 gap-6">
            <div>
                <div className="flex items-center gap-3 mb-1">
                <h1 className="text-3xl font-bold text-corp-dark tracking-tight">Analytics Board</h1>
                </div>
                <p className="text-corp-text-sec text-sm pl-1">Inteligência Estratégica em Licitações Públicas</p>
            </div>
            
            <div data-html2canvas-ignore className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                {activeFiltersCount > 0 && (
                    <div className="flex items-center gap-2 px-4 py-2 bg-white border border-corp-primary/20 text-corp-primary rounded-full text-sm font-medium shadow-sm mb-2 sm:mb-0">
                    <span>{activeFiltersCount} filtros ativos</span>
                    <button onClick={clearAllFilters} className="hover:text-red-500"><X size={14}/></button>
                    </div>
                )}

                <button 
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className="md:hidden flex items-center gap-2 px-4 py-2.5 bg-white border border-corp-border rounded-lg text-corp-dark font-medium shadow-sm active:bg-gray-50 mb-2 sm:mb-0"
                >
                <Filter size={18} />
                Filtros
                </button>
                
                <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                    <button 
                        onClick={handleExportExcel}
                        className="flex items-center gap-2 px-4 py-2.5 bg-[#217346] hover:bg-[#1e6b41] text-white rounded-md transition-all shadow-sm font-semibold text-sm"
                        title="Exportar dados filtrados para Excel"
                    >
                        <FileSpreadsheet size={18} />
                        <span>Excel</span>
                    </button>

                    <button 
                        onClick={handleExportPDF}
                        disabled={isExportingPdf}
                        className="flex items-center gap-2 px-4 py-2.5 bg-corp-dark hover:bg-slate-800 text-white rounded-md transition-all shadow-sm font-semibold text-sm disabled:opacity-70 disabled:cursor-not-allowed"
                        title="Salvar Apresentação (PDF)"
                    >
                        {isExportingPdf ? <Loader2 size={18} className="animate-spin" /> : <FileDown size={18} />}
                        <span>{isExportingPdf ? 'Gerando...' : 'Salvar PDF'}</span>
                    </button>

                    <div className="hidden sm:block h-8 w-px bg-gray-300 mx-2"></div>

                    <button 
                        onClick={onReset}
                        className="flex items-center gap-2 px-4 py-2.5 bg-white text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-all shadow-sm font-semibold text-sm whitespace-nowrap"
                        title="Carregar nova planilha"
                    >
                        <LogOut size={18} className="rotate-180" /> 
                        <span>Novo Arq.</span>
                    </button>
                </div>
            </div>
            </header>
        </div>

        <div id="section-kpi">
            <KPICards stats={kpis} />
        </div>
        
        <div id="section-charts">
            <Charts data={filteredData} onFilterChange={handleChartFilter} />
        </div>
        
        <div id="section-table">
            <DataTable data={filteredData} />
        </div>

        <div id="section-footer">
            <footer className="mt-10 text-center text-xs text-gray-400 border-t border-gray-200 pt-6">
                <p>© {new Date().getFullYear()} Corporate Analytics System. Confidential Data.</p>
            </footer>
        </div>

      </main>
    </div>
  );
};