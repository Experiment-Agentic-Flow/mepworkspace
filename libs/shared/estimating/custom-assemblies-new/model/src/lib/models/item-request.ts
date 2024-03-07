import { ItemUpsertRequest } from "./item-upsert-request";

export interface ItemRequest {
  operation: string;
  itemId: string;
  Item: ItemUpsertRequest;
}
