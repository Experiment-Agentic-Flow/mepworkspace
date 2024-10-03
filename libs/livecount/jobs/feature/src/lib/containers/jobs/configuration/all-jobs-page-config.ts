import { Injectable } from '@angular/core';
import {
  EstimateGridColumnDefinition,
  ProjectNameCellTemplateComponent,
} from '@hcworkspace/shared/estimating/estimates/feature';
import {
  MEPColumnOptions,
  MEPGridOptions,
  createGridOptions,
  createToolbarOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { JobsPageConfig } from './jobs-page-config';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { take } from 'rxjs';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable()
export class AllJobsPageConfig implements JobsPageConfig {
  gridOptions: MEPGridOptions;
  showAllJobs: boolean;

  constructor(private columnDefinitions: EstimateGridColumnDefinition, private authenticateApi: AuthenticateApi) {
    this.gridOptions = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
    this.showAllJobs = true;

    this.authenticateApi.userId$.pipe(take(1)).subscribe((userId) => {
      this.gridOptions.stateStoring.storageKey = `all-jobs-user-state-${userId}`;
    });

    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.sorting.mode = 'multiple';

  }
  configurePage(hasProjectsFeatureOnLC: boolean, projectId: string, estimates: EstimateInfo[]) {
    return estimates;
  }

  private getGridColumns() {
    const name = this.columnDefinitions.name;
    this.allowReorderingResizingAndSorting(name);

    const projectName = this.columnDefinitions.projectName;
    (projectName.customCellTemplate = {
      templateName: 'projectNameCellTemplate',
      component: ProjectNameCellTemplateComponent,
    }),
      this.allowReorderingResizingAndSorting(projectName);

    const createdBy = this.columnDefinitions.createdBy;
    this.allowReorderingResizingAndSorting(createdBy);

    const createdDate = this.columnDefinitions.createdDate;
    this.allowReorderingResizingAndSorting(createdDate);
    createdDate.sortOrder = 'desc';

    return [name, projectName, createdBy, createdDate];
  }

  private allowReorderingResizingAndSorting(column: MEPColumnOptions) {
    column.allowReordering = true;
    column.allowResizing = true;
    column.allowSorting = true;
  }
}
