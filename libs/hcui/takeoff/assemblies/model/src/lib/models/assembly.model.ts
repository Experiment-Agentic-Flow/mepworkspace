import { AssemblyType, ItemMeasureType } from "@hcworkspace/data-models/estimate-models";
import { AssemblyItem } from "./assembly-item.model";

export interface Assembly {
  assemblyType: AssemblyType;
  catalog: string;
  description: string;
  itemId: string;
  items: AssemblyItem[];
  measureType: ItemMeasureType;
}
