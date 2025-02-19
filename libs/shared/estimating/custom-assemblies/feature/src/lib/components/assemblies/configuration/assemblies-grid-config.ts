import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssembliesGridColumnDefinition } from './assemblies-grid-column-definition';
import { ASSEMBLY_CATEGORIES } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({ providedIn: 'root' })
export class AssembliesGridConfig {
  constructor(private columnDefinitions: AssembliesGridColumnDefinition) {}

  getGridOptions = (assemblyCategory): MEPGridOptions => createGridOptions({
    columns: this.getGridColumns(assemblyCategory),
  });

  private getGridColumns(assemblyCategory: string) {
    return [
      assemblyCategory === ASSEMBLY_CATEGORIES.DESIGNATION ? this.columnDefinitions.designationDescription : this.columnDefinitions.assemblyDescription,
      this.columnDefinitions.creationDate,      
      this.columnDefinitions.modificationDate,      
    ];
  }
}
