import { Injectable } from '@angular/core';
import { WbsTagsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import {
  MEPGridOptions,
  createGridOptions,
  createEditingOptions
} from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable()
export class EstimateTagsGridConfig {
  constructor(private wbsTagsGridColumnDefinition: WbsTagsGridColumnDefinition) { }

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
      scrolling: {
        mode: 'virtual',
        showScrollbar: 'onHover',
        rowRenderingMode: 'virtual',
      },
      paging: {
        enabled: true,
        pageSize: 100
      }
    });

  private getWbsTagsGridColumns() {
    return [this.wbsTagsGridColumnDefinition.name];
  }
}
