import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyItemUi } from './assembly-item-ui';

export interface Assembly {
  id: string;
  key?: string;
  description: string;
  category?: string;
  created: Date;
  modified: Date;
  assemblyType?: AssemblyType;
  assemblyItems?: AssemblyItemUi[];
  inUse?: boolean;
}
