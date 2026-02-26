import { inject, Injectable } from '@angular/core';
import { BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import DataSource from 'devextreme/data/data_source';
import { BidBreakdownViewGridColumnDefinition } from './bid-breakdown-view-grid-column-definition';
import { TranslocoService } from '@jsverse/transloco';
import { defaultCustomButtonToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { featureScopeName } from '../../../transloco.scope';

@Injectable()
export class BidBreakdownViewGridConfig {
  private readonly columnDefinitions = inject(BidBreakdownViewGridColumnDefinition);
  private readonly regionService = inject(RegionService);
  private readonly applicationSettingsApi = inject(ApplicationSettingsApi);
  private readonly translocoService = inject(TranslocoService);
  
  getGridOptions(dataSource: DataSource | BidBreakdownView[], onExportClick: () => void): MEPGridOptions {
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

    this.setupToolbarOptions(options, onExportClick);
    return options;
  }

  private setupToolbarOptions(options: MEPGridOptions, onExportClick: () => void): void {
    options.toolbarOptions.visible = true;
    options.toolbarOptions.showColumnPicker = true;
    options.toolbarOptions.columnPickerLocation = 'right';
    options.toolbarOptions.items = [
      {
        ...defaultCustomButtonToolbarItem,
        id: 'download-bid-breakdown',
        dataProductId: 'downloadBidBreakdownButton',
        iconOnly: true,
        icon: 'download_line',
        templateCssClass: 'modus-icons modus-icons--outlined',
        tooltipText: this.translocoService.translate(`${featureScopeName}.export.downloadTooltip`),
        itemClicked: onExportClick,
        disabled: false,
      },
    ];
  }
}
