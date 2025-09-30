import { Injectable } from '@angular/core';
import { ProjectNameCellTemplateComponent } from '@hcworkspace/shared/estimating/estimates/feature';
import {
  MEPColumnOptions,
  MEPGridOptions,
  createGridOptions,
  createToolbarOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateCloseoutQuotesGridColumnDefinition } from './estimate-closeout-quotes-grid-column-definition';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { takeUntil } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Injectable({
  providedIn: 'root',
})
export class EstimateCloseoutQuotesGridConfig {
  options: MEPGridOptions;

  constructor(
    private columnDefinitions: EstimateCloseoutQuotesGridColumnDefinition,
    private hcuiEstimatesApi: HcuiEstimatesApi
  ) {
    this.hcuiEstimatesApi.currencySymbol$.pipe(takeUntilDestroyed()).subscribe((currencySymbol) => {
      this.options = createGridOptions({
        columns: this.getGridColumns(),
        columnAutoWidth: false,
      });
      this.options.currencySymbol = currencySymbol;
    });
  }

  private getGridColumns() {
    return [
        this.columnDefinitions.createdDate,
        this.columnDefinitions.description, 
        this.columnDefinitions.supplier, 
        this.columnDefinitions.cost,
        this.columnDefinitions.costAdjPercent,
        this.columnDefinitions.costAdjAmount,
        this.columnDefinitions.netCost,
        this.columnDefinitions.tax,
        this.columnDefinitions.overhead,
        this.columnDefinitions.markup,
        this.columnDefinitions.total,
    ];
  }
}
