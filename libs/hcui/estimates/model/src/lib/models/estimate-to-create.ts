import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { HcuiEstimate } from './hcui-estimate';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';

export class EstimateToCreate {
  transactionId: string;
  estimateViewModel: HcuiEstimate;
  generateNewProject: boolean;
  projectInfo?: { projectId?: string; projectName?: string; trimbleConnectLicenseId?: string };
  templateEstimateId?: string;
  customerForest?: string;
  withTakeoff?: boolean;
  workBreakdownTreeList?: WorkBreakdownTree[];
  physicalDrawings?: PhysicalDrawing[];
}
