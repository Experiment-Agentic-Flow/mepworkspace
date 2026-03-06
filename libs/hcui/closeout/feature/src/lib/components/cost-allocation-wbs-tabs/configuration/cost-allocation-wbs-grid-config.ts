import { Injectable, inject } from '@angular/core';
import {
  createGridOptions,
  createSelectionOptions,
  MEPGridOptions
} from '@hcworkspace/shared/user-interface/mep-grid';
import { CostAllocationWbsGridColumnDefinition } from './cost-allocation-wbs-grid-column-definition';
import { WbsCostAllocation } from '@hcworkspace/hcui/closeout/model';
import { TranslocoService } from '@jsverse/transloco';

@Injectable()
export class CostAllocationWbsGridConfig {
  private readonly columnDefinitions = inject(CostAllocationWbsGridColumnDefinition);
  private readonly translocoService = inject(TranslocoService);

  getGridOptions(
    dataSource: WbsCostAllocation[],
    onCreateNewTag: () => void,
    onRowUpdating?: (e: any) => void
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

    return options;
  }
}
