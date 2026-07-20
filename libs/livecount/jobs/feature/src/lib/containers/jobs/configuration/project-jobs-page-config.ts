import { Injectable } from '@angular/core';
import { EstimateGridColumnDefinition } from '@hcworkspace/shared/estimating/estimates/feature';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { createGridOptions, createToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { JobsPageConfig } from './jobs-page-config';
import { JobsPageStatusColumnDefinition } from './jobs-page-status-column-definition';

@Injectable()
export class ProjectJobsPageConfig implements JobsPageConfig {
  readonly gridOptions = createGridOptions({
    columns: this.getGridColumns(),
    toolbarOptions: createToolbarOptions(),
  });
  readonly showAllJobs = false;
  readonly refreshEstimatesInfo = true;
  readonly storageKey = 'jobs-user-state';

  constructor(
    private columnDefinitions: EstimateGridColumnDefinition,
    private statusColumnDefinitions: JobsPageStatusColumnDefinition
  ) {}

  private getGridColumns() {
    const nameColumnDefinition = { ...this.columnDefinitions.name };
    nameColumnDefinition.width = '40%';

    return [
      nameColumnDefinition,
      this.statusColumnDefinitions.status,
      this.columnDefinitions.createdDate,
      this.columnDefinitions.lastOpenedDate,
    ];
  }

  configurePage(hasProjectsFeatureOnLC: boolean, projectId: string, estimates: EstimateInfo[]) {
    if (hasProjectsFeatureOnLC) {
      estimates = estimates.filter((e: EstimateInfo) => e.projectId === projectId);
      estimates = estimates.map((estimate) => {
        return {
          ...estimate,
          status: EstimationStatusTypes[estimate.status] ?? EstimationStatusTypes.None,
        };
      });
    }
    return estimates;
  }
}

export enum EstimationStatusTypes {
  None = 'None',
  InProgress = 'InProgress',
  ReadyForEstimating = 'ReadyForEstimating',
  Completed = 'Completed',
}
