import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { EstimateStatus } from './estimate-status';

export interface EstimateInfo {
  createdDate: Date;
  dueDate: Date;
  estimateId?: string;
  estimatorName: string;
  hasAccessToProject?: boolean;
  id: string;
  industry: DiscriminatorIndustry;
  name: string;
  projectId: string;
  projectName: string;
  status: EstimateStatus;
}
