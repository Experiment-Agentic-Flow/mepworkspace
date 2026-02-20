import { inject, Injectable } from '@angular/core';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import DataSource from 'devextreme/data/data_source';
import { BidBreakdownViewGridColumnDefinition } from './bid-breakdown-view-grid-column-definition';

@Injectable()
export class BidBreakdownViewGridConfig {
  private readonly columnDefinitions = inject(BidBreakdownViewGridColumnDefinition);
  private readonly regionService = inject(RegionService);
  private readonly applicationSettingsApi = inject(ApplicationSettingsApi);

  getGridOptions(dataSource: DataSource | unknown[]): MEPGridOptions {
    const options = createGridOptions({
      dataSource: dataSource,
      height: '100%',
      columns: this.columnDefinitions.getColumns(),
      editing: {
        allowUpdating: false,
      },
      sorting: {
        mode: 'multiple',
      },
      scrolling: {
        mode: 'virtual',
        showScrollbar: 'always',
        rowRenderingMode: 'virtual',
      },
      stateStoring: {
        enabled: true,
        type: 'localStorage',
      },
      currencySymbol: this.regionService.getCurrencySymbolBasedOnRegion(this.applicationSettingsApi.region()),
    });

    return options;
  }
}
