import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { BomListGridColumnDefinition } from './bom-list-grid-column-definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable()
export class BomListGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: BomListGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });
  }

  getGridOptions = (): MEPGridOptions => {
    return this.options;
  };

  private getGridColumns() {
    return [
      this.columnDefinitions.bomName,
      this.columnDefinitions.bomDescription,
      this.columnDefinitions.applicationName,
      this.columnDefinitions.createDate,
      this.columnDefinitions.createdBy,
      this.columnDefinitions.lastUpdatedDate,
    ];
  }
}
