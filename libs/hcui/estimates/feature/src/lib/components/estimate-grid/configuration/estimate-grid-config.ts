import { Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateGridColumnDefinition } from './estimate-grid-column-definition';

@Injectable({
  providedIn: 'root',
})
export class EstimateGridConfig {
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
      this.columnDefinitions.estimateId,
      this.columnDefinitions.status,
      this.columnDefinitions.submitByDate,
      this.columnDefinitions.industry,
      this.columnDefinitions.createdDate,
      this.columnDefinitions.createdBy,
    ];
  }
}
