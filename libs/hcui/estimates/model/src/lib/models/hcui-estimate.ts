import { WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

export interface HcuiEstimate extends Estimate {
  projectId: string;
  workBreakdownTreeList?: WorkBreakdownTree[];
}
