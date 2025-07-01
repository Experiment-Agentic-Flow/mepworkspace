import { ItemRequest } from "./item-request";

export interface ItemsRequest {
  assemblyId: string;
  assemblyCategory: string; 
  items: ItemRequest[];
}
