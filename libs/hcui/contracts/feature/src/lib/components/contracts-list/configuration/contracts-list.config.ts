import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { ContractsListColumnDefinition } from './contracts-list-column-definition';

@Injectable({
  providedIn: 'root',
})
export class ContractsListConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: ContractsListColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      sorting: {
        mode: 'none',
        showSortIndexes: false,
      },
      allowColumnResizing: false,
      allowColumnReordering: false,
      editing: {
        allowUpdating: false,
      }
    });
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.id,
      this.columnDefinitions.name,
      this.columnDefinitions.description,
      this.columnDefinitions.creationDate,
      this.columnDefinitions.status,
    ];
  }
}
