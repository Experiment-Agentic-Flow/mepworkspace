export class ProjectDetailsModel {
  id: string;
  name: string;
  startDate: string;
  completionDate: string;
  createdOn: string;
  createdBy: string;
  projectManager?: string;
  estimator?: string;
  accountingId?: string;
  internalId?: string;
  address?: string;
}
