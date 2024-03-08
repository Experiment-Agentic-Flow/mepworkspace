import { EstimateStatus } from './estimate-status';

export interface EstimateInfo {
  id: string;
  name: string;
  estimatorName?: string;
  dueDate?: Date;
  createdDate?: Date;
  status?: EstimateStatus;
  projectId?: string;
  projectName?: string;
  hasAccessToProject?: boolean;
}
