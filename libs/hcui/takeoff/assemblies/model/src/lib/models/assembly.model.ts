import { AssemblyCategory, AssemblyType, ItemMeasureType } from "@hcworkspace/data-models/estimate-models";
import { AssemblyItem } from "./assembly-item.model";

export interface Assembly extends AssemblyHeaderDefinition {
  annotationGroupId?: string,
  catalog: string;
  count?: number;
  id?: string;
  items: AssemblyItem[];
  length?: number;
  parallelRuns?: number;
  measureType: ItemMeasureType;
}
 export interface AssemblyHeaderDefinition {
  assemblyCategory?: AssemblyCategory;
  assemblyType: AssemblyType;
  description: string;
  itemId: string;
  key?: string;
 }
