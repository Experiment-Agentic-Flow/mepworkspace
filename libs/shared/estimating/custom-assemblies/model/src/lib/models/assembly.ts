import {
  AssemblyType,
} from '@hcworkspace/data-models/estimate-models';

export interface Assembly {
  id: string;
  description: string;
  category?: string;
  created: Date;
  modified: Date;
  assemblyType?: AssemblyType;
}
