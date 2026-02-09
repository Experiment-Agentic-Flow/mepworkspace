import { inject, Injectable } from '@angular/core';
import {
  createGridOptions,
  MEPGridOptions
} from '@hcworkspace/shared/user-interface/mep-grid';
import DataSource from 'devextreme/data/data_source';
import { ApplicationSettingsApi } from 'libs/shared/application-settings/api/src/application-settings-api';
import { RegionService } from 'libs/shared/utilities/region/src/lib/services/region.service';
import { BidBreakdownGridColumnDefinition } from './bid-breakdown-grid-column-definition';
import { BidBreakdownItem } from '@hcworkspace/hcui/closeout/data-access';

@Injectable()
export class BidBreakdownGridConfig {
  private readonly columnDefinitions = inject(BidBreakdownGridColumnDefinition);
  private readonly regionService = inject(RegionService);
  private readonly applicationSettingsApi = inject(ApplicationSettingsApi);

  getGridOptions(dataSource: DataSource | BidBreakdownItem[]): MEPGridOptions {
    const options = createGridOptions({
      dataSource: dataSource,
      height: '100%',
      columns: this.columnDefinitions.getColumns(),
      editing: {
        allowUpdating: false
      },
      sorting: {
        mode: 'multiple'
      },
      scrolling: {
        mode: 'virtual',
        showScrollbar: 'always',
        rowRenderingMode: 'virtual'
      },
      stateStoring: {
        enabled: true,
        type: 'localStorage',
      },
      currencySymbol: this.regionService.getCurrencySymbolBasedOnRegion(
        this.applicationSettingsApi.region()
      ),
      showBorders: false,
    });

    return options;
  }
}
