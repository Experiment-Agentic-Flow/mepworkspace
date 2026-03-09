import { inject, Injectable, TemplateRef } from '@angular/core';
import { Router } from '@angular/router';
import { BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultCustomButtonToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import DataSource from 'devextreme/data/data_source';
import { BidBreakdownViewGridColumnDefinition } from './bid-breakdown-view-grid-column-definition';
import { TranslocoService } from '@jsverse/transloco';
import { defaultCustomHtmlToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { featureScopeName } from '../../../transloco.scope';

@Injectable()
export class BidBreakdownViewGridConfig {
  private readonly columnDefinitions = inject(BidBreakdownViewGridColumnDefinition);
  private readonly regionService = inject(RegionService);
  private readonly applicationSettingsApi = inject(ApplicationSettingsApi);
  private readonly translocoService = inject(TranslocoService);
  private readonly router = inject(Router);

  getGridOptions(dataSource: DataSource | BidBreakdownView[], messageTemplate?: TemplateRef<any>, downloadBidBreakdownTemplate: TemplateRef<unknown> | null = null): MEPGridOptions {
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
      noDataInfoGraphic: {
        imageSrc: '',
        title: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.noDataTitle'),
        message: '',
        messageTemplate: messageTemplate,
        showOnlyOnInitialLoad: false,
      },
    });

    this.setupToolbarOptions(options, downloadBidBreakdownTemplate);
    return options;
  }

  private setupToolbarOptions(
    options: MEPGridOptions,
    downloadBidBreakdownTemplate: TemplateRef<unknown> | null
  ): void {
    options.toolbarOptions.visible = true;
    options.toolbarOptions.showColumnPicker = true;
    options.toolbarOptions.columnPickerLocation = 'right';
    options.toolbarOptions.items = [
      {
        ...defaultCustomButtonToolbarItem,
        visible: true,
        id: 'allocateCost',
        text: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.allocateCost'),
        tooltipText: this.translocoService.translate('bidBreakdownFeature.bidBreakdownViewGrid.allocateCostTooltip'),
        templateCssClass: 'theme-button-primary-outline',
        itemClicked: () => {
          this.router.navigate(['/estimate-closeout/cost-allocation']);
        },
      },
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'download-bid-breakdown',
        dataProductId: 'downloadBidBreakdownButton',
        htmlTemplateRef: downloadBidBreakdownTemplate,
        tooltipText: this.translocoService.translate(`${featureScopeName}.export.downloadTooltip`),
        disabled: false,
      },
    ];
  }
}
