import { ItemRequest } from '@hcworkspace/shared/estimating/content/assembly-library/model';

export interface CreateAssemblyAndItemsRequest {
  description: string;
  listId: string;
  key?: string;
  assemblyCategory?: string;
  items?: ItemRequest[];
  correlationId?: string;
  assemblyId?: string;
  assemblyType?: string;
  transactionId: string;
}
