import { Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProjectDistributorsGridColumnDefinition } from './project-distributors-grid-column-definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable()
export class ProjectDistributorsGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: ProjectDistributorsGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });
  }

  getGridOptions = (): MEPGridOptions => {
    return this.options;
  };

  private getGridColumns() {
    return [this.columnDefinitions.distributorName, this.columnDefinitions.accountId];
  }
}
