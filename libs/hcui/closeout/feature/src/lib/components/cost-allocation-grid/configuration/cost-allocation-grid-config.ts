import { Injectable, inject } from '@angular/core';
import {
  createGridOptions,
  createSelectionOptions,
  createToolbarOptions,
  MEPGridOptions
} from '@hcworkspace/shared/user-interface/mep-grid';
import { CostAllocationGridColumnDefinition } from './cost-allocation-grid-column-definition';
import DataSource from 'devextreme/data/data_source';
import { TranslocoService } from '@jsverse/transloco';
import { CostAllocationItem } from '@hcworkspace/hcui/closeout/model';

@Injectable()
export class CostAllocationGridConfig {
  private readonly columnDefinitions = inject(CostAllocationGridColumnDefinition);
  private readonly translocoService = inject(TranslocoService);

  getGridOptions(dataSource: DataSource | CostAllocationItem[]): MEPGridOptions {
    const options = createGridOptions({
      dataSource: dataSource,
      keyExpr: 'id',
      height: '100%',
      columns: this.columnDefinitions.getColumns(),
      editing: {
        allowUpdating: false
      },
      selection: createSelectionOptions({
        mode: 'multiple',
        showCheckBoxesMode: 'onClick'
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
        type: 'localStorage',
      },
      summary: {
        totalItems: [
          {
            column: 'id',
            summaryType: 'count',
          },
        ],
      },
      noDataInfoGraphic: {
        imageSrc: '',
        title: this.translocoService.translate('closeoutFeature.costAllocationGrid.noDataTitle'),
        message: ' ', // Will be populated dynamically with links
        showOnlyOnInitialLoad: false,
      }
    });

    return options;
  }
}
