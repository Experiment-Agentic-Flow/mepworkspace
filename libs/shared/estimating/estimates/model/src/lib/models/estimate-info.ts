import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { EstimateStatus } from './estimate-status';

export interface EstimateInfo {
  createdDate: Date;
  dueDate: Date;
  // the end user creates this value, it's for their use only and it's not to be confused with an identifier  that is used in the backend
  estimateid: string;
  estimatorName: string;
  hasAccessToProject?: boolean;
  id: string;
  industry: Industry;
  lastOpenedDate?: Date | null;
  name: string;
  projectId: string;
  projectName: string;
  status: EstimateStatus;
}
