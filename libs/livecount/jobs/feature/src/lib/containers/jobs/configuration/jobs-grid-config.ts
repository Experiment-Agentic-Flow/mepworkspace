import { Injectable } from '@angular/core';
import { EstimateGridColumnDefinition } from '@hcworkspace/shared/estimating/estimates/feature';
import { MEPGridOptions, createGridOptions, createToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable({
  providedIn: 'root',
})
export class JobsGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: EstimateGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
  }

  private getGridColumns() {
    const nameColumnDefinition = { ...this.columnDefinitions.name };
    nameColumnDefinition.width = '40%';

    return [nameColumnDefinition, this.columnDefinitions.createdDate];
  }
}
