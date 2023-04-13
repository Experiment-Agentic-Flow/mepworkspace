import { ProjectsGridColumnDefinition } from './projects-grid-column-definition';
import { Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root',
})
export class ProjectsGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: ProjectsGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const { name, startDate, endDate, createdOn, modificationDate, modifiedBy, projectOwnership } = this.columnDefinitions;
    return [name, startDate, endDate, createdOn, modificationDate, modifiedBy, projectOwnership];
  }
}
