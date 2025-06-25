import { AssemblyType } from "@hcworkspace/data-models/estimate-models";

export interface CreateAssemblyRequest {
  listId: string;
  description: string;
  assemblyId: string;
  assemblyCategory?: string;
  assemblyType?: AssemblyType;
}
