import { Injectable } from '@angular/core';
import { WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { MEPGridOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable()
export class CompanyCategoryGridConfig {
  constructor(private wbsGridColumnDefinition: WbsGridColumnDefinition) {}

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getCompanyCategoryGridColumns(),
      editing: {
        mode: 'cell',
      },
    });

  private getCompanyCategoryGridColumns() {
    return [this.wbsGridColumnDefinition.name, this.wbsGridColumnDefinition.industry];
  }
}
