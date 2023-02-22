import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { PriceRequestListGridColumnDefinition } from './price-request-list-grid-column-definition';

@Injectable()
export class PriceRequestListGridConfig {
  constructor(
    public translocoService: TranslocoService,
    public columnDefinitions: PriceRequestListGridColumnDefinition
  ) {}
  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getGridColumns()
    })
  private getGridColumns(){
    return [
      this.columnDefinitions.job,
      this.columnDefinitions.distributorPrice,
      this.columnDefinitions.lastColumnAlt
    ]
  }
}
