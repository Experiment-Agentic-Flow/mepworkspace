import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssembliesGridColumnDefinition } from './assemblies-grid-column-definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
 @Injectable({ providedIn: 'root' })
export class AssembliesGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: AssembliesGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });
  }

  getGridOptions = (): MEPGridOptions => {
    return this.options;
  };

  private getGridColumns() {
    return [
      this.columnDefinitions.description,
      this.columnDefinitions.creationDate,
      this.columnDefinitions.createdBy,
      this.columnDefinitions.modificationDate,
      this.columnDefinitions.modifiedBy,
    ];
  }
}
