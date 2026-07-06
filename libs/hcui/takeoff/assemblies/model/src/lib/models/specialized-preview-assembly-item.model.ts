import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { AssemblyItem } from './assembly-item.model';

export interface SpecializedPreviewAssemblyItem extends AssemblyItem {
  assemblyCategory?: AssemblyCategory;
  count?: number;
  lengthAddition?: number;
  parallelRuns?: number;
  runsToFill?: number;
  lengthMultiplier?: number;
  wireAllowance?: number;
  totalPrice?: number;
}
