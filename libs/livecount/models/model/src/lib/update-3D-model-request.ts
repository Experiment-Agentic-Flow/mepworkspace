import { PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';

export interface Update3DModelRequest<T = string | string[] | PsetDefinition[]> {
  id: string;
  fieldName: string;
  updatedValue: T;
}
export interface UpdateModelActiveVersionFieldRequest {
  modelId: string;
  fieldName: string;
  updatedValue: string;
  versionNumber: Number;
}

export interface Update3DModelRequestCollection {
  updates: Update3DModelRequest[];
}
