import { Injectable } from '@angular/core';
import { EstimateGridColumnDefinition } from '@hcworkspace/shared/estimating/estimates/feature';
import { MEPGridOptions, createGridOptions, createToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { JobsPageConfig } from './jobs-page-config';

@Injectable({
  providedIn: 'root',
})
export class AllJobsPageConfig implements JobsPageConfig {
  gridOptions: MEPGridOptions;
  showAllJobs: boolean;

  constructor(private columnDefinitions: EstimateGridColumnDefinition) {
    this.gridOptions = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
    this.showAllJobs = true;
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.name,
      this.columnDefinitions.projectId,
      this.columnDefinitions.createdBy,
      this.columnDefinitions.createdDate,
    ];
  }
}
