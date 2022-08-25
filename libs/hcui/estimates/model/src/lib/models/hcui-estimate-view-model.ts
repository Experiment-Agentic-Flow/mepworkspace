import { WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { EstimateViewModel } from '@hcworkspace/shared/estimating/estimates/model';

export class HcuiEstimateViewModel extends EstimateViewModel {
  constructor(user: string) {
    super(user);
  }
  projectId: string;
  workBreakdownTreeList?: WorkBreakdownTree[] = [];
}
