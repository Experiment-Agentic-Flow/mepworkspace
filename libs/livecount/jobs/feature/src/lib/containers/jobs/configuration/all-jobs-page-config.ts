import { inject, Injectable } from '@angular/core';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import {
  EstimateGridColumnDefinition,
  ProjectNameCellTemplateComponent,
} from '@hcworkspace/shared/estimating/estimates/feature';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { createGridOptions, createToolbarOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { JobsPageConfig } from './jobs-page-config';

@Injectable()
export class AllJobsPageConfig implements JobsPageConfig {
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly projectsApi = inject(ProjectsApi);
  readonly gridOptions = createGridOptions({
    columns: this.getGridColumns(),
    toolbarOptions: createToolbarOptions(),
  });
  readonly showAllJobs = true;
  readonly refreshEstimatesInfo = false;
  readonly storageKey = 'all-jobs-user-state';

  constructor(private columnDefinitions: EstimateGridColumnDefinition) {}

  configurePage(hasProjectsFeatureOnLC: boolean, projectId: string, estimates: EstimateInfo[]) {
    return estimates;
  }

  private getGridColumns() {
    const name = this.columnDefinitions.name;
    this.allowReorderingResizingAndSorting(name);

    const projectName = this.columnDefinitions.projectName;
    projectName.customCellTemplate = {
      templateName: 'projectNameCellTemplate',
      component: ProjectNameCellTemplateComponent,
    };

    this.allowReorderingResizingAndSorting(projectName);

    const createdBy = this.columnDefinitions.createdBy;
    this.allowReorderingResizingAndSorting(createdBy);

    const createdDate = this.columnDefinitions.createdDate;
    this.allowReorderingResizingAndSorting(createdDate);
    createdDate.sortOrder = 'desc';

    const lastOpenedDate = this.columnDefinitions.lastOpenedDate;
    this.allowReorderingResizingAndSorting(lastOpenedDate);


    return [name, projectName, createdBy, createdDate, lastOpenedDate];
  }

  private allowReorderingResizingAndSorting(column: MEPColumnOptions) {
    column.allowReordering = true;
    column.allowResizing = true;
    column.allowSorting = true;
  }
}
