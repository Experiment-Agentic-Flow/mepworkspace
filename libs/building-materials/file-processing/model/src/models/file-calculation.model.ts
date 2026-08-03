import { CalculationSourceField } from './calculation-source-field.model';

export interface CalculationVariant {
  formula: string;
  description: string;
  lastUsedAt: string;
}

export interface FileCalculation {
  targetField: string;
  dataType: string;
  sourceFields: CalculationSourceField[];
  formula?: string | null;
  variants?: CalculationVariant[];
}
