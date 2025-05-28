import { ItemRequest } from "@hcworkspace/shared/estimating/custom-assemblies/model";

export interface UpdateAssemblyRequest {
  description: string;
  listId: string;
  assemblyCategory?: string;
  items?: ItemRequest[];
  correlationId?: string;
  assemblyId: string;
}
