import { CalculationSourceField } from './calculation-source-field.model';

export interface FileCalculation {
  targetField: string;
  dataType: string;
  sourceFields: CalculationSourceField[];
  formula?: string | null;
}
