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
      disableCellEditor: (dataField, rowIndex, data) => this.disableCellEditor(dataField, rowIndex, data),
    });
  }

  disableCellEditor(dataField: string, rowIndex: number, rowData: any): boolean {
    let disabled = false;
    const drawing: Drawing = rowData;

    if (drawing.activeVersionId) {
      disabled = true;
    }

    return disabled;
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const { selection, thumbnailPath, name, versionText, hasAnnotations, status, scale, uploaded, showHidePreviousVersions, blank1 } = this.columnDefinitions;
    return [selection, thumbnailPath, name, versionText, hasAnnotations, status, scale, uploaded, showHidePreviousVersions, blank1];
  }
}
