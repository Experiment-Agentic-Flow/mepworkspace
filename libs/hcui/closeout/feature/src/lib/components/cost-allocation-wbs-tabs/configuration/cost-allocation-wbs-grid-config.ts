import { Injectable, Signal, computed, inject, signal } from '@angular/core';
import { createGridOptions, createSelectionOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { CostAllocationWbsGridColumnDefinition } from './cost-allocation-wbs-grid-column-definition';
import { CostAllocation, WbsCostAllocation } from '@hcworkspace/hcui/closeout/model';
import { TranslocoService } from '@jsverse/transloco';
import { getDefaultCustomButtonToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';

@Injectable()
export class CostAllocationWbsGridConfig {
  private readonly columnDefinitions = inject(CostAllocationWbsGridColumnDefinition);
  private readonly translocoService = inject(TranslocoService);

  getGridOptions(
    dataSource: WbsCostAllocation[],
    onCreateNewTag: () => void,
    onClearClick: () => void,
    onSelectionChanged: (event: any) => void,
    selectedItemKeys: Signal<string[]>,
    selectedCostAllocations: Signal<CostAllocation[]>,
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
          getDefaultCustomButtonToolbarItem({
            id: 'wbs-clear',
            itemClicked: () => onClearClick(),
            templateCssClass: 'theme-btn-text-primary btn-clear-selection',
            text: this.translocoService.translate('closeoutFeature.wbsCostAllocation.clear'),
            isDisabled: computed(() => selectedItemKeys().length === 0),
            tooltip: computed(() =>
              selectedItemKeys().length > 0
                ? this.translocoService.translate('closeoutFeature.wbsCostAllocation.clearValuesTooltip')
                : this.translocoService.translate('closeoutFeature.wbsCostAllocation.clearValuesTooltipDisabled')
            ),
            location: 'after',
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
    });

    if (onRowUpdating) {
      options.onRowUpdating = onRowUpdating;
    }

    options.onEditorPreparing = (e: any) => {
      if (
        e.parentType === 'dataRow' &&
        (e.dataField === 'allocatedPercentage' || e.dataField === 'allocatedCost')
      ) {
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
}
