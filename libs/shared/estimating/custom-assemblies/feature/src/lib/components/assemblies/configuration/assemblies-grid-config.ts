import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssembliesGridColumnDefinition } from './assemblies-grid-column-definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({ providedIn: 'root' })
export class AssembliesGridConfig {
  constructor(private columnDefinitions: AssembliesGridColumnDefinition) {}

  getGridOptions = (): MEPGridOptions =>  createGridOptions({
    columns: this.getGridColumns(),
  });

  private getGridColumns() {
    return [
      this.columnDefinitions.description,
      this.columnDefinitions.creationDate,      
      this.columnDefinitions.modificationDate,      
    ];
  }
}
