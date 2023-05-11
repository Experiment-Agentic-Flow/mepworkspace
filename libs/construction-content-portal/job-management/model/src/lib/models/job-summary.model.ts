export interface JobsModel {
  id: number;
  name: string;
  parentName: string;
  mfrName: string;
  status: string;
  priority: string;
  assignee: string;
  lastUpdated: string;
  priceEffectiveDate?: string;
  propertyGroups?: JobsModel[]
}
