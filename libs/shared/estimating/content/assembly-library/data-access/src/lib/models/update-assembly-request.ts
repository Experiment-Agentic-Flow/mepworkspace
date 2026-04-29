import { ItemRequest } from '@hcworkspace/shared/estimating/content/assembly-library/model';

export interface UpdateAssemblyRequest {
  assemblyCategory?: string;
  assemblyId: string;
  assemblyType?: string; // Optional, can be used to specify the type of assembly
  correlationId?: string;
  estimateId?: string;
  description: string;
  key?: string;
  items?: ItemRequest[];
  listId: string;
  transactionId: string;
}
