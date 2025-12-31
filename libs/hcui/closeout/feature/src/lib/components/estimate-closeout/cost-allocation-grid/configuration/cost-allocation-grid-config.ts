import { Injectable, inject } from '@angular/core';
import {
  createGridOptions,
  createSelectionOptions,
  createToolbarOptions,
  MEPGridOptions
} from '@hcworkspace/shared/user-interface/mep-grid';
import { CostAllocationGridColumnDefinition } from './cost-allocation-grid-column-definition';
import DataSource from 'devextreme/data/data_source';

@Injectable()
export class CostAllocationGridConfig {
  private readonly columnDefinitions = inject(CostAllocationGridColumnDefinition);

  getGridOptions(dataSource: DataSource): MEPGridOptions {
    const options = createGridOptions({
      dataSource: dataSource,
      keyExpr: 'id',
      height: 'calc(100vh - 200px)',
      columns: this.columnDefinitions.getColumns(),
      editing: {
        allowUpdating: false
      },
      selection: createSelectionOptions({
        mode: 'multiple',
        showCheckBoxesMode: 'always'
      }),
      sorting: {
        mode: 'multiple'
      },
      filterRow: {
        visible: true
      },
      scrolling: {
        mode: 'virtual',
        showScrollbar: 'always',
        rowRenderingMode: 'virtual'
      },
      toolbarOptions: createToolbarOptions({
        visible: true
      }),
      stateStoring: {
        enabled: true,
        type: 'localStorage'
      }
    });

    return options;
  }
}
