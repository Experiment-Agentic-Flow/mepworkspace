import { AssemblyType } from '@hcworkspace/data-models/estimate-models';

export interface Designation {
  id: string;
  description: string;
  assemblyType?: AssemblyType;
  
}