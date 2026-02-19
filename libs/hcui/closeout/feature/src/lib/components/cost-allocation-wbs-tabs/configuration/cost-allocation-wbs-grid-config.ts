import { Injectable, inject } from '@angular/core';
import {
  createGridOptions,
  createSelectionOptions,
  MEPGridOptions
} from '@hcworkspace/shared/user-interface/mep-grid';
import { CostAllocationWbsGridColumnDefinition } from './cost-allocation-wbs-grid-column-definition';
import { WbsCostAllocation } from '@hcworkspace/hcui/closeout/model';

@Injectable()
export class CostAllocationWbsGridConfig {
  private readonly columnDefinitions = inject(CostAllocationWbsGridColumnDefinition);

  getGridOptions(
    dataSource: WbsCostAllocation[]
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
      }
    });

    return options;
  }
}
