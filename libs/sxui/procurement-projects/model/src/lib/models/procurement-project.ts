import { Procurement } from './procurement';
import { ProjectAddress, ProjectModel } from '@hcworkspace/shared/platform/projects/model';

export interface ProcurementProject extends ProjectModel {
  completionDate: string;
  createdOn: string;
  updatedOn: string;
  createdBy: string;
  address?: ProjectAddress;
  procurement: Procurement;
}
