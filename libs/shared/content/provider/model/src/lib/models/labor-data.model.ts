import { LaborValues } from './labor-values.model';

export interface LaborData {
  value?: number;
  uom?: string;
  laborValues?: LaborValues;
}
