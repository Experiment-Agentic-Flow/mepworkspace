import { NewDrawingListGridColumnDefinition } from './new-drawing-list-grid-column-definition';
import { Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root'
})
export class NewDrawingListGridConfig {
  options: MEPGridOptions;
  constructor(private columnDefinitions: NewDrawingListGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions()
    });
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const { selection, thumbnailPath, name, hasAnnotations, status, scale, uploaded } = this.columnDefinitions;
    return [selection, thumbnailPath, name, hasAnnotations, status, scale, uploaded];
  }
}
