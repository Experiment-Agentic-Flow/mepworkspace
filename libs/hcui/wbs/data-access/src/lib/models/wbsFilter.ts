import { Region } from '@hcworkspace/data-models/estimate-models';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';

export interface WbsFilter {
  industry: Industry;
  region: Region;
  customerForestId: string;
  estimateId: string;
}
