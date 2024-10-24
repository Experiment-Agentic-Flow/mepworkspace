import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

export abstract class JobsPageConfig {
  gridOptions: MEPGridOptions;
  showAllJobs: boolean;
  configurePage: (hasProjectsFeatureOnLC: boolean, projectId: string, estimates: EstimateInfo[]) => EstimateInfo[];
  storageKey: string;
  resetSelectedData: () => void;
}
