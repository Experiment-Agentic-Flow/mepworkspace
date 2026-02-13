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
import { CostAllocation, CostAllocationSource } from '@hcworkspace/hcui/closeout/model';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';

@Injectable()
export class CostAllocationGridConfig {
  private readonly columnDefinitions = inject(CostAllocationGridColumnDefinition);
  private readonly translocoService = inject(TranslocoService);
  private readonly userSettingsApi = inject(UserSettingsApi);
  costAllocationGrid_settingsKey = 'cost-allocation-grid';

  getGridOptions(dataSource: CostAllocationSource[]): MEPGridOptions {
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
      type: 'custom',
      customSave: (state) => {
        this.customSave(state, this.costAllocationGrid_settingsKey);
      },
      customLoad: () => {
        return this.customLoad(this.costAllocationGrid_settingsKey);
      },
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
   
  private customLoad(gridStoreKey: string): any {
    return this.userSettingsApi.userSettings()?.[gridStoreKey];
  }

  private customSave(state: any, gridStoreKey: string) {
    // Store only column settings and exclude estimate-specific data
    const settingsToStore = {
      columns: state.columns, // Stores visibility, width and order
      filterValues: state.filterValues,
      filterPanel: state.filterPanel,
    };
    this.userSettingsApi.updateUserSettings(gridStoreKey, settingsToStore);
  }
}
