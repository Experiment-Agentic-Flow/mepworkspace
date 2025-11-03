import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { SearchResultsAssemblyDetailGridColumnDefinition } from './search-results-assembly-detail-grid-column-definition';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class SearchResultsAssemblyDetailGridConfig {

  constructor(
    private columnDefinitions: SearchResultsAssemblyDetailGridColumnDefinition,
  ) {}

  getGridOptions = (assemblyCategory: string): MEPGridOptions => {
      return createGridOptions({
        columns: this.getGridColumns(assemblyCategory),
      });
  }

  private getGridColumns(assemblyCategory: string) {
    const gridColumns = [
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.size,
      this.columnDefinitions.base,
      this.columnDefinitions.quantity,
      this.columnDefinitions.frequency,
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.manufacturer,
      this.columnDefinitions.installationType,
      this.columnDefinitions.color,
      this.columnDefinitions.material,
      this.columnDefinitions.finish,
    ];

    if (assemblyCategory === AssemblyCategory.Designation) {
      return [this.columnDefinitions.quotedItem, ...gridColumns];
    }
    return gridColumns;
  }

}
