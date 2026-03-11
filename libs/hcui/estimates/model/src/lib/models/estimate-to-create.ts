import { DuplicateOptions } from './duplicate-options';
import { HcuiEstimate } from './hcui-estimate';

export class EstimateToCreate {
  transactionId: string;
  estimateViewModel: HcuiEstimate;
  generateNewProject: boolean;
  projectInfo?: { projectId?: string; projectName?: string; trimbleConnectLicenseId?: string };
  templateEstimateId?: string;
  customerForest?: string;
  withTakeoff?: boolean;
  duplicateOptions?: DuplicateOptions;
}
