import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileText, Radio, AlertCircle } from 'lucide-react';
import { SaleRecord } from '../types';
import { parseCurrency } from '../services/utils';

interface FileUploadProps {
  onDataLoaded: (data: SaleRecord[], fileName: string) => void;
}

// Mapeamento: "Nome na Planilha" -> "Nome no Código"
const columnMapping: Record<string, keyof SaleRecord> = {
  'FASE / STATUS': 'FASE_STATUS',
  'N° EDITAL': 'Numero_Edital',
  'DATA': 'Data',
  'HORÁRIO': 'Horario',
  'PORTAL': 'Portal',
  'UASG': 'UASG',
  'MUNICÍPIO /ORGÃO': 'Municipio_Orgao',
  'UF': 'UF',
  'VALOR GLOBAL': 'Valor_Global',
  'TIPO DE OBJETO': 'Tipo_Objeto',
  'NOSSO ATESTADO/CAT ATENDE O EDITAL?': 'Nosso_Atestado_Cat_Atende',
  'QUAL CAT O EDITAL EXIGE?': 'Cat_Exigida',
  'USINA ?': 'Usina',
  'PEDE GARANTIA DA PROPOSTA?': 'Pede_Garantia_Proposta',
  'EXIGÊNCIA ADICIONAL?': 'Exigencia_Adicional',
  'OBJETO': 'Objeto'
};

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const normalizeData = (rawData: any[]): SaleRecord[] => {
    return rawData.map(row => {
      const newRow: any = {};
      Object.entries(columnMapping).forEach(([csvHeader, internalKey]) => {
        const foundKey = Object.keys(row).find(
            k => k.trim().toUpperCase() === csvHeader.trim().toUpperCase()
        );
        let value = foundKey ? row[foundKey] : '';
        if (internalKey === 'Valor_Global') {
          newRow[internalKey] = parseCurrency(value);
        } else {
          newRow[internalKey] = (value !== undefined && value !== null) ? String(value).trim() : '';
        }
      });
      return newRow as SaleRecord;
    });
  };

  const processFile = async (file: File) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[worksheetName];
      const jsonData = XLSX.utils.sheet_to_json<any>(worksheet);

      if (jsonData.length > 0) {
        const normalizedData = normalizeData(jsonData);
        const hasValidData = normalizedData.some(row => row.Numero_Edital || row.Objeto || row.Valor_Global > 0);

        if (!hasValidData) {
           setError("Não foi possível identificar as colunas. Verifique se os cabeçalhos do arquivo correspondem ao padrão esperado.");
           setIsLoading(false);
           return;
        }

        onDataLoaded(normalizedData, file.name);
      } else {
        setError("O arquivo está vazio.");
      }
    } catch (err) {
      console.error(err);
      setError("Erro ao processar o arquivo. Certifique-se de que é um Excel ou CSV válido.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 animate-in fade-in zoom-in-95 duration-500">
      <div className="text-center mb-10 max-w-lg">
        <h2 className="text-3xl font-bold text-corp-dark mb-3">Análise de Editais Brasil</h2>
        <p className="text-corp-text-sec text-sm">
          Carregue sua planilha de <strong className="text-corp-dark">Cotações</strong> ou <strong className="text-corp-dark">Fechamentos</strong> para gerar inteligência.
        </p>
        <p className="text-[10px] text-gray-400 mt-2">Suporte a CSV e Excel</p>
      </div>

      <div
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
        className={`
          w-full max-w-2xl min-h-[400px] border-2 border-dashed rounded-3xl transition-all duration-300
          flex flex-col items-center justify-center gap-8 bg-white shadow-xl relative overflow-hidden
          ${isDragging ? 'border-corp-primary scale-[1.02] bg-blue-50' : 'border-gray-200 hover:border-corp-primary/50'}
        `}
      >
        {/* Background Icons (Decorative) */}
        <div className="flex gap-6 opacity-80 text-corp-dark">
           <div className="p-4 bg-gray-100 rounded-2xl"><FileText size={32} /></div>
           <div className="p-4 bg-gray-100 rounded-2xl"><Radio size={32} /></div>
        </div>

        <div className="text-center z-10">
          <p className="text-lg font-semibold text-corp-dark mb-1">
            {isLoading ? "Processando..." : "Arraste e solte seu arquivo"}
          </p>
          <p className="text-xs text-gray-400">ou clique para buscar no computador</p>
        </div>

        <label className="z-10 px-8 py-3 bg-corp-dark text-white rounded-lg font-bold text-sm hover:bg-slate-800 transition-all cursor-pointer shadow-lg hover:shadow-xl hover:-translate-y-1">
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : (
            "Selecionar Arquivo"
          )}
          <input type="file" className="hidden" accept=".xlsx, .xls, .csv" onChange={handleChange} disabled={isLoading} />
        </label>
        
        {error && (
            <div className="absolute bottom-4 left-4 right-4 bg-red-50 text-red-600 px-4 py-3 rounded-xl border border-red-100 text-xs flex items-center justify-center gap-2">
                <AlertCircle size={16} />
                {error}
            </div>
        )}
      </div>
    </div>
  );
};