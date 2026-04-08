import { inject, Injectable } from '@angular/core';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { TranslocoService } from '@jsverse/transloco';
import { BidBreakdownDefinitionsGridColumnDefinition } from './bid-breakdown-definitions-grid-column-definition';

@Injectable()
export class BidBreakdownDefinitionsGridConfig {
  private readonly columnDefinitions = inject(BidBreakdownDefinitionsGridColumnDefinition);
  private readonly regionService = inject(RegionService);
  private readonly applicationSettingsApi = inject(ApplicationSettingsApi);
  private readonly translocoService = inject(TranslocoService);

  getGridOptions(): MEPGridOptions {
    const options = createGridOptions({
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
      noDataInfoGraphic: {
        imageSrc: '',
        title: this.translocoService.translate('bidBreakdownFeature.bidBreakdownDefinitionsGrid.noDataTitle'),
        message: this.translocoService.translate('bidBreakdownFeature.bidBreakdownDefinitionsGrid.noDataMessage'),
        showOnlyOnInitialLoad: false,
      },
    });

    return options;
  }
}
