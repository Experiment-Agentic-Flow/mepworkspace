import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Procurement } from './procurement';

export interface ProcurementProjectResponse extends ProjectResponse {
  procurement: Procurement;
}
