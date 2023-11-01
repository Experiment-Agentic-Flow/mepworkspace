import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DrawingsRenameReviewGridColumnDefinition } from './drawings-rename-review-grid-column-definition';

@Injectable()
export class DrawingsRenameReviewGridConfig {
  options: MEPGridOptions;
  constructor(private columnDefinitions: DrawingsRenameReviewGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const { originalDrawingName, extractedDrawingName } = this.columnDefinitions;
    return [originalDrawingName, extractedDrawingName];
  }
}
