import { Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DrawingGridColumnDefinition } from './drawing-grid-column-definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable()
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
    const {
      highlighter,
      selection,
      thumbnailPath,
      numberText,
      name,
      versionText,
      hasAnnotations,
      hasAIDetections,
      status,
      scale,
      uploaded,
      showHidePreviousVersions,
      blank1,
    } = this.columnDefinitions;

    return [
      highlighter,
      selection,
      thumbnailPath,
      numberText,
      name,
      versionText,
      hasAnnotations,
      hasAIDetections,
      status,
      scale,
      uploaded,
      showHidePreviousVersions,
      blank1,
    ];
  }
}
