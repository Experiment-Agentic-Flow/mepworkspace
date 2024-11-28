import { SelectModelPropertiesColumnDefinition } from './select-model-properties-grid-column-definition';
import { Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root',
})
export class SelectModelPropertiesGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: SelectModelPropertiesColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const {selection, name, setName, type } = this.columnDefinitions;
    return [selection, name, setName, type];
  }
}
