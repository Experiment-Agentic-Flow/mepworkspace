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
      stateStoring: {
        enabled: true,
        storageKey: 'drawing-grid-user-state',
        type: 'localStorage',
      },
    });
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const {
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
    } = this.columnDefinitions;

    return [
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
    ];
  }
}
