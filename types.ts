export interface SaleRecord {
  FASE_STATUS: string;
  Numero_Edital: string;
  Data: string; // dd/mm/yyyy
  Horario: string;
  Portal: string;
  UASG: string;
  Municipio_Orgao: string;
  UF: string;
  Valor_Global: number;
  Tipo_Objeto: string;
  Nosso_Atestado_Cat_Atende: string;
  Cat_Exigida: string;
  Usina: string;
  Pede_Garantia_Proposta: string;
  Exigencia_Adicional: string;
  Objeto: string;
}

export interface KPIStats {
  totalValue: number;
  totalCount: number;
  averageTicket: number;
  uniquePortals: number;
}

export interface FilterState {
  startDate: string;
  endDate: string;
  portal: string;
  uf: string;
  tipoObjeto: string;
  status: string;
  atendeAtestado: string;
}

export interface ChartData {
  name: string;
  value: number;
}

export interface User {
  name: string;
  email: string;
  avatar?: string;
}

export interface HistoryItem {
  id: string;
  fileName: string;
  date: string;
  recordCount: number;
  totalValue: number;
  data: SaleRecord[];
}