import { ModelGridColumnDefinition } from './model-grid-column-definition';
import { Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root',
})
export class ModelGridConfig {
  options: MEPGridOptions;
  constructor(private columnDefinitions: ModelGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const { selection, thumbnailPath, name, status, uploaded } = this.columnDefinitions;
    return [selection, thumbnailPath, name, status, uploaded];
  }
}
