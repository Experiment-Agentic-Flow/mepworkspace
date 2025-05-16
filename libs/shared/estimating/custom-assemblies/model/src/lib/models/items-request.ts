import { AssemblyType } from "@hcworkspace/data-models/estimate-models";
import { ItemRequest } from "./item-request";
import { AssemblyCategory } from "./assembly-category.enum";

export interface ItemsRequest {
  assemblyId: string;
  assemblyCategory: string; 
  items: ItemRequest[];
}
