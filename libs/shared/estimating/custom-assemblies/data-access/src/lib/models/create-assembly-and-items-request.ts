import { ItemRequest } from "@hcworkspace/shared/estimating/custom-assemblies/model";

export interface CreateAssemblyAndItemsRequest {
  description: string;
  listId: string;
  assemblyCategory?: string;
  items?: ItemRequest[];
  correlationId?: string;
  assemblyId?: string;
  assemblyType?: string; 
  transactionId: string;
}