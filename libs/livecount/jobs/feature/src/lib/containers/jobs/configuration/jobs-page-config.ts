import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

export abstract class JobsPageConfig {
  gridOptions: MEPGridOptions;

  showAllJobs: boolean;

  /**
   * If true, should get estimates info from the server when showing the jobs page (even if estimates info may have
   * been loaded previously when visiting the page).
   */
  refreshEstimatesInfo: boolean;

  configurePage: (hasProjectsFeatureOnLC: boolean, projectId: string, estimates: EstimateInfo[]) => EstimateInfo[];

  storageKey: string;

  resetSelectedData: () => void;
}
