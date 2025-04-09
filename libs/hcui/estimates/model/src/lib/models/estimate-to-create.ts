import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

export class EstimateToCreate {
  transactionId: string;
  estimateViewModel: Estimate;
  generateNewProject: boolean;
  projectInfo?: { projectId?: string; projectName?: string; trimbleConnectLicenseId?: string };
  templateEstimateId?: string;
  customerForest?: string;
  withTakeoff?: boolean;
}
