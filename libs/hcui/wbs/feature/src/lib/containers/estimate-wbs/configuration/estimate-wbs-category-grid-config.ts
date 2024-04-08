import { Injectable } from '@angular/core';
import { WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { MEPGridOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable()
export class EstimateWbsCategoryGridConfig {
  constructor(private wbsGridColumnDefinition: WbsGridColumnDefinition) {}

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getWbsCategoryGridColumns(),
      editing: {
        mode: 'cell',
      },
    });

  private getWbsCategoryGridColumns() {
    return [this.wbsGridColumnDefinition.name, this.wbsGridColumnDefinition.industry];
  }
}
