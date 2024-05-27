import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssemblyDetailsGridColumnDefinition } from './assembly-details-grid-column-definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable()
export class AssemblyDetailsGridConfig {
  options: MEPGridOptions;
  optionsNew: MEPGridOptions;

  constructor(private columnDefinitions: AssemblyDetailsGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });
    this.optionsNew = createGridOptions({
      columns: this.getGridColumnsNew(),
    });
  }

  getGridOptions = (): MEPGridOptions => {
    return this.options;
  };

  getGridOptionsNew = (): MEPGridOptions => {
    return this.optionsNew;
  };

  private getGridColumns() {
    return [
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.size,
      this.columnDefinitions.baseOld,
      this.columnDefinitions.quantityOld,
    ];
  }

  private getGridColumnsNew() {
    return [
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.size,
      this.columnDefinitions.base,
      this.columnDefinitions.quantity,
      this.columnDefinitions.frequency,
    ];
  }
}
