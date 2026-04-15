import { PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';

export interface Update3DModelRequest<T = string | string[] | PsetDefinition[]> {
  id: string;
  fieldName: string;
  updatedValue: T;
}
export interface UpdateModelActiveVersionRequest {
  modelId: string;
  fieldName: string;
  updatedValue: string;
}

export interface Update3DModelRequestCollection {
  updates: Update3DModelRequest[];
}
