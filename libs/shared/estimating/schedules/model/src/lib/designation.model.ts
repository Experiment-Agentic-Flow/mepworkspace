
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';

export interface Designation {
  id: string;
  description: string;
  key: string;
  scheduleCategory?: string;
  assemblyCategory?: AssemblyCategory;
}

