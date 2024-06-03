import { VersionDrawingsSelectionGridColumnDefinition } from './version-drawings-selection-grid-column-definition';
import { Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable()
export class VersionDrawingsSelectionGridConfig {
  options: MEPGridOptions;
  constructor(private columnDefinitions: VersionDrawingsSelectionGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),      
    });
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const { name } = this.columnDefinitions;
    return [name];
  }
}
