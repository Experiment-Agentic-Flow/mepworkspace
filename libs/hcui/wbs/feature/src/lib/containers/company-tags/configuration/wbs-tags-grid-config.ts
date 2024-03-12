import { Injectable } from '@angular/core';
import { WbsTagsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { MEPGridOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable()
export class WbsTagsGridConfig {
  constructor(private wbsTagsGridColumnDefinition: WbsTagsGridColumnDefinition) {}

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getWbsTagsGridColumns(),
      editing: {
        mode: 'cell',
      },
    });

  private getWbsTagsGridColumns() {
    return [this.wbsTagsGridColumnDefinition.name];
  }
}
