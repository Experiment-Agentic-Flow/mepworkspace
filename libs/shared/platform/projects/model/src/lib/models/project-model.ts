import { License } from './license';
import { ProjectAddress } from './project-address';

export class ProjectModel {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  licenseId: string;
  currentUserRole?: string;
  license?: License;
  address?: ProjectAddress;
}
