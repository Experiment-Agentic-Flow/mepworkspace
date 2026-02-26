import { Injectable, inject, Signal } from '@angular/core';
import { createGridOptions, createSelectionOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { CostAllocationWbsGridColumnDefinition } from './cost-allocation-wbs-grid-column-definition';
import { TranslocoService } from '@jsverse/transloco';
import { BreakdownItem } from '@hcworkspace/hcui/closeout/model';

@Injectable()
export class CostAllocationWbsGridConfig {
  private readonly columnDefinitions = inject(CostAllocationWbsGridColumnDefinition);
  private readonly translocoService = inject(TranslocoService);

  getGridOptions(
    dataSource: BreakdownItem[],
    currencySymbol: Signal<string>,
    getToBeDistributedAmount: () => number,
    onCreateNewTag: () => void
  ): MEPGridOptions {
    const options = createGridOptions({
      dataSource: dataSource,
      keyExpr: 'id',
      height: '100%',
      columns: this.columnDefinitions.getColumns(),
      columnAutoWidth: false,
      allowColumnResizing: false,
      allowColumnReordering: false,
      editing: {
        allowUpdating: true,
        mode: 'cell',
      },
      selection: createSelectionOptions({
        mode: 'multiple',
        showCheckBoxesMode: 'always',
        selectAllMode: 'page',
      }),
      sorting: {
        mode: 'none',
      },
      filterRow: {
        visible: false,
      },
      scrolling: {
        mode: 'standard',
        showScrollbar: 'always',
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
            cssClass: 'allocation-summary-text',
          },
          {
            column: 'percentage',
            summaryType: 'count',
            customizeText: () => '',
            cssClass: 'summary-cell-empty',
          },
          {
            column: 'amount',
            summaryType: 'count',
            customizeText: () => '',
            cssClass: 'summary-cell-empty',
          },
          {
            column: 'containsTakeoffs',
            summaryType: 'count',
            customizeText: () => '',
            cssClass: 'summary-cell-empty',
          },
        ] as any[],
      },
      noDataInfoGraphic: {
        imageSrc: '',
        title: this.translocoService.translate('closeoutFeature.wbsCostAllocation.noBreakdowns'),
        message: this.translocoService.translate('closeoutFeature.wbsCostAllocation.noBreakdownsMessage'),
        showOnlyOnInitialLoad: false,
        buttonText: this.translocoService.translate('closeoutFeature.wbsCostAllocation.newBreakdownTag'),
        buttonAction: onCreateNewTag,
      },
    });

    return options;
  }
}
