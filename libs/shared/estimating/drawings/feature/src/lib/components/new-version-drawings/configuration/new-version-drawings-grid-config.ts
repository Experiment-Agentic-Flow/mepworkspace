import { NewVersionDrawingsGridColumnDefinition } from './new-version-drawings-grid-column-definition';
import { Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root',
})
export class NewVersionDrawingsGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: NewVersionDrawingsGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const {selection, name, versionText, uploaded } = this.columnDefinitions;
    return [selection, name, versionText, uploaded];
  }
}