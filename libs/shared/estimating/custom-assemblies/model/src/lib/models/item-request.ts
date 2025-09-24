import { AssemblyComponent } from "./assembly-component";
import { ItemUpsertRequest } from "./item-upsert-request";
import { OperationType } from "./operation-type";

export interface ItemRequest {
  operation: OperationType;
  itemId: string;
  item: ItemUpsertRequest;
  extendedProperties?: AssemblyComponent
}
