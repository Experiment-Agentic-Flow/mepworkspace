import { FileCalculation } from './file-calculation.model';

export interface FileCalculationResponse {
  fileId: string;
  calculations: FileCalculation[];
  primaryKeyTargetFields: string[];
}
