import { ItemRequest } from "./item-request";

export interface ReplaceAssemblyRequest {
  description: string;
  listId: string;
  assemblyCategory?: string;
  items?: ItemRequest[];
  
}
