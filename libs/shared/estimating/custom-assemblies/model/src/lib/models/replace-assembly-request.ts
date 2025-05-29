import { AssemblyType } from "@hcworkspace/data-models/estimate-models";

export interface ReplaceAssemblyRequest {
  description: string;
  listId: string;
  assemblyType?: AssemblyType
}
