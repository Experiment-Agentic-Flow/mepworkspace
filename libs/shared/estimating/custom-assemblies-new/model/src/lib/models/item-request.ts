import { ItemUpsertRequest } from "./item-upsert-request";

export interface ItemRequest {
  operation: string;
  itemId: string;
  item: ItemUpsertRequest;
}
