import { Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorsGridColumnDefinition } from './distributors-grid-column-definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable()
export class DistributorsGridConfig {
  options: MEPGridOptions;

  constructor(public columnDefinitions: DistributorsGridColumnDefinition) {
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
      this.columnDefinitions.distributorAddress,
      this.columnDefinitions.emailAddresses,
      this.columnDefinitions.vendorCode,
      this.columnDefinitions.statusUtc,
      this.columnDefinitions.status,
      this.columnDefinitions.actions,
    ];
  }
}
