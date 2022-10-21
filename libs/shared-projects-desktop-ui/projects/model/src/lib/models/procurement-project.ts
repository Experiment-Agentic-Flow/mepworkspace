import { Procurement } from './procurement';
import { ProjectAddress, ProjectModel } from '@hcworkspace/shared/projects/model';

export interface ProcurementProject extends ProjectModel {
  completionDate: string;
  createdOn: string;
  createdBy: string;
  address?: ProjectAddress;
  procurement: Procurement;
}
