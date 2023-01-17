import { subJobModel } from "./sub-job.model";
export interface JobSummaryModel {
  id: string;
  name: string;
  mfrName: string;
  status: string;
  priority: string;
  assignee: string;
  lastUpdated: string;
  subJob?: subJobModel[]
}
