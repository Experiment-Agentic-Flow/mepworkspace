import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

export abstract class JobsPageConfig {
  gridOptions: MEPGridOptions;  
  showAllJobs: boolean;
  //TODO: gridStorageKey and configurePage will be add in HON-27206
  //add gridStorageKey: string 
  //configurePage: (projectId: string, estimates: EstimateInfo[]) => EstimateInfo[];
}
