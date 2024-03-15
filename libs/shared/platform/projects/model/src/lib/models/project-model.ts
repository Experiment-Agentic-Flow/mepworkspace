import { License } from './license';

export class ProjectModel {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  licenseId: string;
  currentUserRole?: string;
  license?: License;
}
