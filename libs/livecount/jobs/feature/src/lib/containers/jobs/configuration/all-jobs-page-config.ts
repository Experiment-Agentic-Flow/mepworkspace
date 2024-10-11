import { inject, Injectable } from '@angular/core';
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
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';

@Injectable()
export class AllJobsPageConfig implements JobsPageConfig {
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly projectsApi = inject(ProjectsApi);
  gridOptions: MEPGridOptions;
  showAllJobs: boolean;
  storageKey: string;
  constructor(private columnDefinitions: EstimateGridColumnDefinition) {
    this.gridOptions = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
    this.showAllJobs = true;
    this.storageKey = 'all-jobs-user-state';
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

  resetSelectedData() {
    this.projectsApi.resetSelectedProject();
    this.estimatesApi.clearSelectedEstimate();
  }
}
