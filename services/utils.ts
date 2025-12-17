import { SaleRecord } from '../types';

export const parseDate = (dateStr: string): Date => {
  if (!dateStr) return new Date();
  if (typeof dateStr !== 'string') return new Date(dateStr);
  
  // Expecting dd/mm/yyyy
  const parts = dateStr.split('/');
  if (parts.length === 3) {
    return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
  }
  return new Date(dateStr);
};

export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const parseCurrency = (value: any): number => {
  if (typeof value === 'number') return value;
  if (!value) return 0;
  
  if (typeof value === 'string') {
    // Remove "R$", remove espaços invisíveis, remove pontos de milhar
    // Ex: "R$ 3.112.024,34" -> "3112024,34" -> 3112024.34
    // Ex: " R$ 10 934.221,59 " -> lida com espaços internos também
    const cleanString = value
      .replace(/R\$/g, '')      // Remove R$
      .replace(/\s/g, '')       // Remove todos os espaços (incluindo separadores de milhar como '10 934')
      .replace(/\./g, '')       // Remove pontos de milhar
      .replace(',', '.');       // Troca vírgula decimal por ponto

    return parseFloat(cleanString) || 0;
  }
  return 0;
};

export const getUniqueValues = (data: SaleRecord[], key: keyof SaleRecord): string[] => {
  const values = new Set(data.map(item => String(item[key] || '')).filter(v => v !== ''));
  return Array.from(values).sort();
};