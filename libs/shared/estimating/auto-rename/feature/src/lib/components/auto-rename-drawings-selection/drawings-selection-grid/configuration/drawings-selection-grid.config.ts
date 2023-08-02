import { DrawingsSelectionGridColumnDefinition } from './drawings-selection-grid-column-definition';
import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable()
export class DrawingsSelectionGridConfig {
  options: MEPGridOptions;
  constructor(private columnDefinitions: DrawingsSelectionGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const { name, isCurrentDrawing } = this.columnDefinitions;
    return [name, isCurrentDrawing];
  }
}
