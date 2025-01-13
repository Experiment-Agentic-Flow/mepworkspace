import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssemblyDetailsGridColumnDefinition } from './assembly-details-grid-column-definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable()
export class AssemblyDetailsGridConfig {
  options: MEPGridOptions;

  constructor(public columnDefinitions: AssemblyDetailsGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });
  }

  getGridOptions = (): MEPGridOptions => {
    return this.options;
  };

  private getGridColumns() {
    return [
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.size,
      this.columnDefinitions.base,
      this.columnDefinitions.quantity,
      this.columnDefinitions.frequency,
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.manufacturerName,
      this.columnDefinitions.installationType,
      this.columnDefinitions.color,
      this.columnDefinitions.material,
      this.columnDefinitions.finish,
    ];
  }
}
