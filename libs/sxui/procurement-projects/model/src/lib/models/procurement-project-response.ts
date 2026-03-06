import { Project } from '@hcworkspace/shared/platform/projects/model';
import { Procurement } from './procurement';

export interface ProcurementProjectResponse extends Project {
  procurement: Procurement;
}
