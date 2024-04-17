import { EstimateStatus } from './estimate-status';

export interface EstimateInfo {
  id: string;
  name: string;
  estimateId?: string;
  estimatorName?: string;
  dueDate?: Date;
  createdDate?: Date;
  status?: EstimateStatus;
  industry?: string;
  projectId?: string;
  projectName?: string;
  hasAccessToProject?: boolean;
}
