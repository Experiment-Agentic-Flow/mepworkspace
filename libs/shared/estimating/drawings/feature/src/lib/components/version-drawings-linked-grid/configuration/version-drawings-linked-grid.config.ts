import { VersionDrawingsLinkedGridColumnDefinition } from './version-drawings-linked-grid-column-definition';
import { Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable()
export class VersionDrawingsLinkedGridConfig {
  options: MEPGridOptions;
  constructor(private columnDefinitions: VersionDrawingsLinkedGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
      height: '100px'   
    });
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const { linkedNames, unlink } = this.columnDefinitions;
    return [linkedNames, unlink];
  }
}
