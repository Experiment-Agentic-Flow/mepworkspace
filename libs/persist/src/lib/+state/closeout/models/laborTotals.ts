export interface LaborTotals {
  id: string;
  totalHours?: number;
  total?: number;
  correctionFactoring?: number;
  performanceFactoring?: number;
  laborRates?: number;
  incidentalLabor?: number;
  indirectLabor?: number;
  laborTotals?: LaborTotal[];
}

export interface LaborTotalFactor {
  id:string;
  name?: string;
  cost?: number;
  burden?: number;
  fringe?: number;
  total?: number;
}

export interface LaborTotal{
  id: string;
  factors?: LaborTotalFactor[];
  preAdjustmentTotal?: number;
  tax?: number;
  markup?: number;
  overhead?: number;
  total?: number;
}
