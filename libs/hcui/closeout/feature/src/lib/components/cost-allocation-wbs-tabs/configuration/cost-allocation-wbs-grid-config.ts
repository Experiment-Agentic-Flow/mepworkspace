import { Injectable, inject, Signal } from '@angular/core';
import {
  createGridOptions,
  createSelectionOptions,
  createToolbarOptions,
  MEPGridOptions
} from '@hcworkspace/shared/user-interface/mep-grid';
import { CostAllocationWbsGridColumnDefinition } from './cost-allocation-wbs-grid-column-definition';
import { TranslocoService } from '@jsverse/transloco';
import { WbsCostAllocation } from '@hcworkspace/hcui/closeout/model';

@Injectable()
export class CostAllocationWbsGridConfig {
  private readonly columnDefinitions = inject(CostAllocationWbsGridColumnDefinition);
  private readonly translocoService = inject(TranslocoService);

  getGridOptions(
    dataSource: WbsCostAllocation[],
    currencySymbol: Signal<string>,
    getToBeDistributedAmount: () => number
  ): MEPGridOptions {
    const options = createGridOptions({
      dataSource: dataSource,
      keyExpr: 'tagId',
      height: '100%',
      columns: this.columnDefinitions.getColumns(),
      columnAutoWidth: false,
      allowColumnResizing: false,
      allowColumnReordering: false,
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
      summary: {
        totalItems: [
          {
            summaryType: 'custom',
            customizeText: () => {
              const amount = getToBeDistributedAmount();
              const formatted = amount.toFixed(2);
              return 'To be distributed: ' + currencySymbol() + formatted;
            },
            alignment: 'right',
            cssClass: 'allocation-summary-text'
          }
        ]
      }
    });

    return options;
  }
}
