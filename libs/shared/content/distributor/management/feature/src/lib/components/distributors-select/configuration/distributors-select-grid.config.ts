import { Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorsSelectGridColumnDefinition } from './distributors-select-grid-column-defenition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable()
export class DistributorsSelectGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: DistributorsSelectGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
  }

  getGridOptions = (): MEPGridOptions => {
    return this.options;
  };

  private getGridColumns() {
    return [
      this.columnDefinitions.name,
      this.columnDefinitions.distributorId,
      this.columnDefinitions.distributorAddress,
    ];
  }
}
