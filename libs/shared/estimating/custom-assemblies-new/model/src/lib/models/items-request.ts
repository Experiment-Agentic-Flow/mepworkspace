import { ItemRequest } from "./item-request";

export interface ItemsRequest {
  assemblyId: string;
  items: ItemRequest[];
}
