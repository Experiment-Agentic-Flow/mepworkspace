import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

export interface HcuiEstimate extends Estimate {
  projectId: string;
  workBreakdownTreeList?: WorkBreakdownTree[];
}
