import { Injectable } from '@angular/core';
import { MEPGridOptions, createGridOptions, createToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';

@Injectable({ providedIn: 'root' })
export class TakeoffItemGridConfig {
  options: MEPGridOptions;
  constructor(private columnDefinitions: TakeoffItemGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
  }

  private getGridColumns() {
    return [this.columnDefinitions.itemDescription, this.columnDefinitions.itemType, this.columnDefinitions.length, this.columnDefinitions.count, this.columnDefinitions.width, this.columnDefinitions.height,this.columnDefinitions.netVolume,this.columnDefinitions.grossVolume,this.columnDefinitions.bottomSurfacingArea];
  }
}
