import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { EstimateViewModel } from '@hcworkspace/shared/estimating/estimates/model';

export class HcuiEstimateViewModel extends EstimateViewModel {
  constructor(user: string) {
    super(user);
  }
  projectId: string;
  workBreakdownTreeList?: WorkBreakdownTree[] = [];
}
