import { PreviousDrawingsGridColumnDefinition } from './previous-drawings-grid-column-definition';
import { Injectable } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root',
})
export class PreviousDrawingsGridConfig {
  options: MEPGridOptions;
  constructor(private columnDefinitions: PreviousDrawingsGridColumnDefinition) {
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
      blank1,
      numberText,
      name,
      versionText,
      blank2,
      scale,
      uploaded,
      blank3,
      downloadPreviousVersion,
      blank4
    } = this.columnDefinitions;

    return [ highlighter, blank1, numberText, name, versionText, blank2,  scale, uploaded, blank3, downloadPreviousVersion, blank4 ];
  }
}
