import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyItemUi } from './assembly-item-ui';

export class AssemblyOrchestrationRequest {
  transactionId: string;
  assemblyId?: string;
  assemblyItems: AssemblyItemUi[];
  name: string;
  key?: string;
  assemblyCategory: string;
  assemblyType: AssemblyType;
  toCreate?: boolean;
}
