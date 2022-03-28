import { Procurement } from './procurement';
import { ProjectModel } from '@hcworkspace/shared/projects/model';

export interface ProcurementProject extends ProjectModel {
  completionDate: string;
  createdOn: string;
  createdBy: string;
  address?: string;
  procurement: Procurement;
}
