import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { ContractsGridColumnDefinition } from './contracts-grid-column-definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root'
})
export class ContractsGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: ContractsGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns()
    });
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.id,
      this.columnDefinitions.name,
      this.columnDefinitions.description,
      this.columnDefinitions.creationDate,
      this.columnDefinitions.status
    ];
  }
}
