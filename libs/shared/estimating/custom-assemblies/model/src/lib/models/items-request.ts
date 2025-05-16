import { AssemblyType } from "@hcworkspace/data-models/estimate-models";
import { ItemRequest } from "./item-request";

export interface ItemsRequest {
  assemblyId: string;
  assemblyType: AssemblyType; 
  items: ItemRequest[];
}
