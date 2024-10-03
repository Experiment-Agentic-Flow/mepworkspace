import { Injectable } from '@angular/core';
import { EstimateGridColumnDefinition } from '@hcworkspace/shared/estimating/estimates/feature';
import { MEPGridOptions, createGridOptions, createToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { JobsPageConfig } from './jobs-page-config';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { take } from 'rxjs';

@Injectable()
export class ProjectJobsPageConfig implements JobsPageConfig {
  gridOptions: MEPGridOptions;
  showAllJobs: boolean;

  constructor(private columnDefinitions: EstimateGridColumnDefinition, private authenticateApi: AuthenticateApi) {
    this.gridOptions = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
    this.showAllJobs = false;

    this.authenticateApi.userId$.pipe(take(1)).subscribe((userId) => {
      this.gridOptions.stateStoring.storageKey = `jobs-user-state-${userId}`;
    });

  }

  private getGridColumns() {
    const nameColumnDefinition = { ...this.columnDefinitions.name };
    nameColumnDefinition.width = '40%';

    return [nameColumnDefinition, this.columnDefinitions.createdDate];
  }

  configurePage(hasProjectsFeatureOnLC: boolean, projectId: string, estimates: EstimateInfo[]) {
    if (hasProjectsFeatureOnLC) {
      if (projectId === NO_PROJECT) {
        estimates = estimates.filter((e: EstimateInfo) => !e.projectId);
      } else {
        estimates = estimates.filter((e: EstimateInfo) => e.projectId === projectId);
      }
    }
    return estimates;
  }
}
