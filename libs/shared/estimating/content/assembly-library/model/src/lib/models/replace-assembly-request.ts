import { ItemRequest } from './item-request';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';

export interface ReplaceAssemblyRequest {
  description: string;
  listId: string;
  assemblyCategory?: string;
  items?: ItemRequest[];
  assemblyType?: AssemblyType;
}
