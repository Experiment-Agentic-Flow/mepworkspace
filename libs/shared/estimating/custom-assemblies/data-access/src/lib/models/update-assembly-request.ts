import { ItemRequest } from "@hcworkspace/shared/estimating/custom-assemblies/model";

export interface UpdateAssemblyRequest {
  description: string;
  listId: string;
  assemblyCategory?: string;
  items?: ItemRequest[];
  correlationId?: string;
  assemblyId: string;
  assemblyType?: string; // Optional, can be used to specify the type of assembly
  transactionId: string;
}
