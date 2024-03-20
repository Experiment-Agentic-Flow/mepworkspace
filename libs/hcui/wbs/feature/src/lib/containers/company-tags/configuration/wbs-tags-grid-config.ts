import { Injectable } from '@angular/core';
import { WbsTagsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { MEPGridOptions, createGridOptions, createEditingOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable()
export class WbsTagsGridConfig {
  constructor(private wbsTagsGridColumnDefinition: WbsTagsGridColumnDefinition) {}

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getWbsTagsGridColumns(),
      editing: createEditingOptions({
        allowAdding: true,
        mode: 'row',
        allowUpdating: true,
        selectTextOnEditStart: true,
      }),
    });

  private getWbsTagsGridColumns() {
    return [this.wbsTagsGridColumnDefinition.name];
  }
}
