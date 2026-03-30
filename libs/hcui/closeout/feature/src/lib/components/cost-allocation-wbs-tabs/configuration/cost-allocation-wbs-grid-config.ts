import { Injectable, Signal, TemplateRef, computed, inject, signal } from '@angular/core';
import {
  createGridOptions,
  createSelectionOptions,
  MEPColumnOptions,
  MEPGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { CostAllocationWbsGridColumnDefinition } from './cost-allocation-wbs-grid-column-definition';
import { CostAllocation, WbsCostAllocation } from '@hcworkspace/hcui/closeout/model';
import { TranslocoService } from '@jsverse/transloco';
import {
  getDefaultCustomButtonToolbarItem,
  getLeftCustomHtmlToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';

@Injectable()
export class CostAllocationWbsGridConfig {
  private readonly columnDefinitions = inject(CostAllocationWbsGridColumnDefinition);
  private readonly translocoService = inject(TranslocoService);

  getGridOptions(
    dataSource: WbsCostAllocation[],
    onCreateNewTag: () => void,
    onClearClick: () => void,
    onFillBalanceClick: () => void,
    onSelectionChanged: (event: any) => void,
    selectedItemKeys: Signal<string[]>,
    selectedCostAllocations: Signal<CostAllocation[]>,
    isFillBalanceDisabled: Signal<boolean>,
    headerTemplateRef?: TemplateRef<any>,
    summaryDisplayFns?: { percentageText: () => string; costText: () => string },
    onRowUpdating?: (e: any) => void
  ): MEPGridOptions {
    const options = createGridOptions({
      dataSource: dataSource,
      onSelectionChanged: onSelectionChanged,
      keyExpr: 'tagId',
      height: '100%',
      columns: this.columnDefinitions.getColumns(selectedCostAllocations),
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
      toolbarOptions: {
        visible: true,
        showColumnGrouping: false,
        reorderItems: {
          isVisible: signal(false),
          isDisabled: signal(false),
        },
        items: [
          getLeftCustomHtmlToolbarItem({
            id: 'wbs-cost-allocation-header-text',
            htmlTemplateRef: headerTemplateRef,
            location: 'before',
          }),
          getDefaultCustomButtonToolbarItem({
            id: 'wbs-clear',
            itemClicked: () => onClearClick(),
            templateCssClass: 'theme-btn-text-primary btn-clear-selection',
            text: this.translocoService.translate('closeoutFeature.wbsCostAllocation.clear'),
            isDisabled: computed(() => selectedItemKeys().length === 0),
            locateInMenu: 'never',
            tooltip: computed(() =>
              selectedItemKeys().length > 0
                ? this.translocoService.translate('closeoutFeature.wbsCostAllocation.clearValuesTooltip')
                : this.translocoService.translate('closeoutFeature.wbsCostAllocation.clearValuesTooltipDisabled')
            ),
             }),
          getDefaultCustomButtonToolbarItem({
            id: 'wbs-fill-balance',
            itemClicked: () => onFillBalanceClick(),
            templateCssClass: 'theme-button-primary-outline-small btn-fill-balance',
            text: this.translocoService.translate('closeoutFeature.wbsCostAllocation.fillBalance'),
            isDisabled: computed(() => isFillBalanceDisabled()),
            locateInMenu: 'never',
            tooltip: computed(() =>
              isFillBalanceDisabled()
                ? this.translocoService.translate('closeoutFeature.wbsCostAllocation.fillBalanceTooltipDisabled')
                : this.translocoService.translate('closeoutFeature.wbsCostAllocation.fillBalanceTooltipEnabled')
            ),
          }),
        ],
        showColumnPicker: false,
      },
      noDataInfoGraphic: {
        imageSrc: '',
        title: this.translocoService.translate('closeoutFeature.wbsCostAllocation.noBreakdowns'),
        message: this.translocoService.translate('closeoutFeature.wbsCostAllocation.noBreakdownsMessage'),
        showOnlyOnInitialLoad: false,
        buttonText: this.translocoService.translate('closeoutFeature.wbsCostAllocation.newBreakdownTag'),
        buttonAction: onCreateNewTag,
      },
      summary: {
        totalItems: this.buildSummaryItems(summaryDisplayFns),
      },
    });

    if (onRowUpdating) {
      options.onRowUpdating = onRowUpdating;
    }

    options.onEditorPreparing = (e: any) => {
      if (e.parentType === 'dataRow' && (e.dataField === 'allocatedPercentage' || e.dataField === 'allocatedCost')) {
        const originalOnInitialized = e.editorOptions.onInitialized;
        e.editorOptions.onInitialized = (args: any) => {
          if (originalOnInitialized) {
            originalOnInitialized(args);
          }
          const component = args.component;
          if (component) {
            requestAnimationFrame(() => {
              const inputElement = component.element()?.querySelector('.dx-texteditor-input');
              if (inputElement) {
                inputElement.select();
              }
            });
          }
        };
      }
    };

    return options;
  }

  private buildSummaryItems(displayFns?: { percentageText: () => string; costText: () => string }) {
    const labelItem = {
      column: 'tagName',
      showInColumn: 'tagName',
      cssClass: 'allocation-summary-text',
      customizeText: () => this.translocoService.translate('closeoutFeature.wbsCostAllocation.amountDistributed'),
    };

    const percentageItem = {
      column: 'allocatedPercentage',
      showInColumn: 'allocatedPercentage',
      summaryType: 'sum',
      customizeText: () => (displayFns ? displayFns.percentageText() : '0.000%'),
    };

    const costItem = {
      column: 'allocatedCost',
      showInColumn: 'allocatedCost',
      summaryType: 'sum',
      customizeText: () => displayFns.costText(),
    };

    return [labelItem, percentageItem, costItem];
  }
}
