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
    getToBeDistributedAmount: () => number
  ): MEPGridOptions {
    const options = createGridOptions({
      dataSource: dataSource,
      keyExpr: 'id',
      height: '100%',
      columns: this.columnDefinitions.getColumns(),
      editing: {
        allowUpdating: true,
        mode: 'cell'
      },
      selection: createSelectionOptions({
        mode: 'multiple',
        showCheckBoxesMode: 'always'
      }),
      sorting: {
        mode: 'none'
      },
      filterRow: {
        visible: false
      },
      scrolling: {
        mode: 'virtual',
        showScrollbar: 'always',
        rowRenderingMode: 'virtual'
      },
      stateStoring: {
        enabled: false,
        type: 'localStorage'
      },
      summary: {
        totalItems: [
          {
            column: 'breakdown',
            summaryType: 'custom',
            customizeText: () => {
              const amount = getToBeDistributedAmount();
              const formatted = amount.toFixed(2);
              return this.translocoService.translate('To be distributed') + ': ' + currencySymbol() + formatted;
            },
            alignment: 'right',
            cssClass: 'allocation-summary-text'
          },
          {
            column: 'percentage',
            summaryType: 'custom',
            customizeText: () => '',
            cssClass: 'summary-cell-empty'
          },
          {
            column: 'amount',
            summaryType: 'custom',
            customizeText: () => '',
            cssClass: 'summary-cell-empty'
          },
          {
            column: 'containsTakeoffs',
            summaryType: 'custom',
            customizeText: () => '',
            cssClass: 'summary-cell-empty'
          }
        ] as any[]
      }
    });

    return options;
  }
}
