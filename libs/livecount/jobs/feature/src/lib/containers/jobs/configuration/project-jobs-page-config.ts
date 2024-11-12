import { Injectable } from '@angular/core';
import { EstimateGridColumnDefinition } from '@hcworkspace/shared/estimating/estimates/feature';
import { MEPGridOptions, createGridOptions, createToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { JobsPageConfig } from './jobs-page-config';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { JobsPageStatusColumnDefinition } from './jobs-page-status-column-definition';

@Injectable()
export class ProjectJobsPageConfig implements JobsPageConfig {
  gridOptions: MEPGridOptions;
  showAllJobs: boolean;
  storageKey: string;

  constructor(private columnDefinitions: EstimateGridColumnDefinition,private statusColumnDefinitions: JobsPageStatusColumnDefinition) {
    this.gridOptions = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
    this.showAllJobs = false;
    this.storageKey = 'jobs-user-state';
  }

  private getGridColumns() {
    const nameColumnDefinition = { ...this.columnDefinitions.name };
    nameColumnDefinition.width = '40%';

    return [nameColumnDefinition, this.statusColumnDefinitions.status, this.columnDefinitions.createdDate];
  }

  configurePage(hasProjectsFeatureOnLC: boolean, projectId: string, estimates: EstimateInfo[]) {
    if (hasProjectsFeatureOnLC) {
      //TODO: Remove this when the LC_AllJobs feature flag is removed HON-28991.
      //This is used for the 'Jobs without project' link in the projects page. That will be removed with the All Jobs feature.
      if (projectId === NO_PROJECT) {
        estimates = estimates.filter((e: EstimateInfo) => !e.projectId);
      } else {
        estimates = estimates.filter((e: EstimateInfo) => e.projectId === projectId);
      }
      const statusList = Object.keys(EstimationStatusTypes);
        estimates = estimates.map((estimate) => {
          return {
            ...estimate,
            status: statusList.includes(estimate.status) ? estimate.status : EstimationStatusTypes.None,
          };
        });
    }
    return estimates;
  }

  resetSelectedData() {
    //This method is used for the all jobs page to clear the selected estimate and project.
    //It dos not need implementation for the project jobs page.
  }
}

export enum EstimationStatusTypes {
  None = "None",
  InProgress = "InProgress",
  ReadyForEstimating = "ReadyForEstimating",
  Completed = "Completed"
}
