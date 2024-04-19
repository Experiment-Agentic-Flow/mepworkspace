import { DrawingGridColumnDefinition } from './drawing-grid-column-definition';
import { Injectable } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root',
})
export class DrawingGridConfig {
  options: MEPGridOptions;
  constructor(private columnDefinitions: DrawingGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
  }

    public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const {highlighter: blank1, selection, thumbnailPath, name, versionText, hasAnnotations, status, scale, uploaded, showHidePreviousVersions, blank2 } = this.columnDefinitions;
    return [blank1, selection, thumbnailPath, name, versionText, hasAnnotations, status, scale, uploaded, showHidePreviousVersions, blank2];
  }
}
