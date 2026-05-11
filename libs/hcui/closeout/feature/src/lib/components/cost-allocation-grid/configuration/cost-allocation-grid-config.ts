import { Injectable, inject } from '@angular/core';
import {
  createGridOptions,
  createSelectionOptions,
  createToolbarOptions,
  MEPGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { CostAllocationGridColumnDefinition } from './cost-allocation-grid-column-definition';
import { TranslocoService } from '@jsverse/transloco';
import { CostAllocationSource } from '@hcworkspace/hcui/closeout/model';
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
        allowUpdating: false,
      },
      selection: createSelectionOptions({
        mode: 'multiple',
        showCheckBoxesMode: 'onClick',
      }),
      sorting: {
        mode: 'multiple',
      },
      syncLookupFilterValues: false,
      filterRow: {
        visible: true,
      },
      scrolling: {
        mode: 'virtual',
        showScrollbar: 'always',
        rowRenderingMode: 'virtual',
      },
      toolbarOptions: createToolbarOptions({
        visible: true,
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
      },
    });

    return options;
  }

  private customLoad(gridStoreKey: string): any {
    const userSettings = this.userSettingsApi.userSettings()?.[gridStoreKey];
    if (!userSettings) return undefined;

    // Discard saved state that predates the fix (when selection column width was also persisted).
    // Count only data columns (those with a dataField) to validate the saved state.
    const dataColumns = this.columnDefinitions.getColumns().filter((col) => !!col.dataField);
    const savedDataColumns = userSettings.columns?.filter((col: any) => !!col.dataField);
    if (savedDataColumns && savedDataColumns.length !== dataColumns.length) {
      return undefined;
    }

    return userSettings;
  }

  private customSave(state: any, gridStoreKey: string) {
    // Filter out columns without dataField (e.g. selection column) to prevent
    // DevExtreme's default selection column width from overriding the configured width.
    // Only dataField, visibleIndex, visible and width are persisted per column.
    const settingsToStore = {
      columns: state.columns
        ?.filter((col: any) => !!col.dataField)
        .map((col: any) => ({
          dataField: col.dataField,
          visibleIndex: col.visibleIndex,
          visible: col.visible,
          width: col.width,
        })),
      filterValues: state.filterValues,
      filterPanel: state.filterPanel,
    };
    this.userSettingsApi.updateUserSettings(gridStoreKey, settingsToStore);
  }
}
