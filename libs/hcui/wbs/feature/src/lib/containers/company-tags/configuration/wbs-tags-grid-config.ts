import { Injectable } from '@angular/core';
import { WbsTagsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import {
  MEPGridOptions,
  createGridOptions,
  createEditingOptions,
  createSelectionOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable()
export class WbsTagsGridConfig {
  constructor(private wbsTagsGridColumnDefinition: WbsTagsGridColumnDefinition) {}

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getWbsTagsGridColumns(),
      editing: createEditingOptions({
        mode: 'cell',
        allowAdding: true,
        allowUpdating: false,
        newRowHasExclusivity: false
      }),
      errorRowEnabled: false,
      repaintChangesOnly: true,
      paging: {
        enabled: false,
      }
    });

  private getWbsTagsGridColumns() {
    return [this.wbsTagsGridColumnDefinition.name];
  }
}
