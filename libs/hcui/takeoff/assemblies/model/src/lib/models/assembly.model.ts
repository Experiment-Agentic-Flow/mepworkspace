import { AssemblyCategory, AssemblyType, ItemMeasureType } from "@hcworkspace/data-models/estimate-models";
import { AssemblyItem } from "./assembly-item.model";

export interface Assembly {
  id?: string;
  assemblyType: AssemblyType;
  catalog: string;
  description: string;
  itemId: string;
  items: AssemblyItem[];
  measureType: ItemMeasureType;
  length?: number;
  count?: number;
  annotationGroupId?: string,
  assemblyCategory?: AssemblyCategory;
}
