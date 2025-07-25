import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssembliesGridColumnDefinition } from './assemblies-grid-column-definition';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';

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
    var isDesignation = assemblyCategory === AssemblyCategory.Designation;

    return isDesignation
      ? this.getGridColumnsDesignation()
      : this.getGridColumnsAssembly();
  }

  private getGridColumnsDesignation() {
    var columns = [
      this.columnDefinitions.designationDescription,
      this.columnDefinitions.assemblyTakeoffType,
      this.columnDefinitions.creationDate,
      this.columnDefinitions.modificationDate,
    ];

    columns.forEach(col => {
      col.width = '25%';
    });
    
    return columns;
  };

  private getGridColumnsAssembly() {
    return [
      this.columnDefinitions.assemblyDescription,
      this.columnDefinitions.creationDate,
      this.columnDefinitions.modificationDate,
    ];
  }
}
