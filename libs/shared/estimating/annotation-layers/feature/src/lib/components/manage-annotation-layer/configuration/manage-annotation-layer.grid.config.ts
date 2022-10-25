import { Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ManageAnnotationLayersGridColumnDefinition } from './manage-annotation-layer.column.definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root',
})
export class ManageAnnotationLayersGridConfig {
  options: MEPGridOptions;
  constructor(private columnDefinitions: ManageAnnotationLayersGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });
    this.options.selection.mode = 'single';
    this.options.editing.allowUpdating = false;
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const { name, defaultStyle } = this.columnDefinitions;
    return [name, defaultStyle];
  }
}
