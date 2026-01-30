import { Injectable, inject, Signal } from '@angular/core';
import {
  createGridOptions,
  createSelectionOptions,
  createToolbarOptions,
  MEPGridOptions
} from '@hcworkspace/shared/user-interface/mep-grid';
import { CostAllocationWbsGridColumnDefinition } from './cost-allocation-wbs-grid-column-definition';
import { TranslocoService } from '@jsverse/transloco';
import { BreakdownItem } from '../models/breakdown-item.model';

@Injectable()
export class CostAllocationWbsGridConfig {
  private readonly columnDefinitions = inject(CostAllocationWbsGridColumnDefinition);
  private readonly translocoService = inject(TranslocoService);

  getGridOptions(
    dataSource: BreakdownItem[],
    currencySymbol: Signal<string>,
    getToBeDistributedAmount: () => number,
    selectedCostsCount: Signal<number>
  ): MEPGridOptions {
    const options = createGridOptions({
      dataSource: dataSource,
      keyExpr: 'id',
      height: '100%',
      columns: this.columnDefinitions.getColumns(selectedCostsCount),
      columnAutoWidth: false,
      editing: {
        allowUpdating: true,
        mode: 'cell'
      },
      selection: createSelectionOptions({
        mode: 'multiple',
        showCheckBoxesMode: 'always',
        selectAllMode: 'page'
      }),
      sorting: {
        mode: 'none'
      },
      filterRow: {
        visible: false
      },
      scrolling: {
        mode: 'standard',
        showScrollbar: 'always'
      },
      stateStoring: {
        enabled: true,
        type: 'localStorage'
      },
      summary: {
        totalItems: [
          {
            column: 'breakdown',
            summaryType: 'count',
            customizeText: () => {
              const amount = getToBeDistributedAmount();
              const formatted = amount.toFixed(2);
              return 'To be distributed: ' + currencySymbol() + formatted;
            },
            alignment: 'right',
            cssClass: 'allocation-summary-text'
          },
          {
            column: 'percentage',
            summaryType: 'count',
            customizeText: () => '',
            cssClass: 'summary-cell-empty'
          },
          {
            column: 'amount',
            summaryType: 'count',
            customizeText: () => '',
            cssClass: 'summary-cell-empty'
          },
          {
            column: 'containsTakeoffs',
            summaryType: 'count',
            customizeText: () => '',
            cssClass: 'summary-cell-empty'
          }
        ] as any[]
      }
    });

    return options;
  }
}
