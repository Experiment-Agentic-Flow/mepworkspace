import { Injectable } from '@angular/core';
import { EstimateGridColumnDefinition } from '@hcworkspace/shared/estimating/estimates/feature';
import { MEPGridOptions, createGridOptions, createToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { GridConfig } from './grid-config';

@Injectable({
  providedIn: 'root',
})
export class AllJobsGridConfig implements GridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: EstimateGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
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
