import { Injectable } from '@angular/core';
import { WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { MEPGridOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable()
export class WbsCategoryGridConfig {
  gridOptions: MEPGridOptions;

  constructor(private wbsGridColumnDefinition: WbsGridColumnDefinition) {
    this.gridOptions = createGridOptions({
      columns: this.getWbsCategoryGridColumns(),
      editing: {
        mode: 'cell',
      },
    });
  }

  getWbsCategoryGridColumns() {
    return [this.wbsGridColumnDefinition.name, this.wbsGridColumnDefinition.industry];
  }
}
