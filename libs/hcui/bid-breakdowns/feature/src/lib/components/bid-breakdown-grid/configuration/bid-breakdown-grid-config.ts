import { inject, Injectable, TemplateRef } from '@angular/core';
import { Router } from '@angular/router';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultCustomButtonToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { BidBreakdownGridColumnDefinition } from './bid-breakdown-grid-column-definition';
import { TranslocoService } from '@jsverse/transloco';
import { defaultCustomHtmlToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { featureScopeName } from '../../../transloco.scope';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';

@Injectable()
export class BidBreakdownGridConfig {
  private readonly columnDefinitions = inject(BidBreakdownGridColumnDefinition);
  private readonly regionService = inject(RegionService);
  private readonly applicationSettingsApi = inject(ApplicationSettingsApi);
  private readonly translocoService = inject(TranslocoService);
  private readonly router = inject(Router);

  getDefaultView(): View {
    return {
      id: 'bid-breakdown-default',
      name: 'All Columns',
      gridConfig: null,
      isDefaultView: true,
    };
  }

  getGridOptions(
    messageTemplate?: TemplateRef<unknown>,
    downloadBidBreakdownTemplate: TemplateRef<unknown> | null = null,
    viewSelectorTemplate: TemplateRef<unknown> | null = null,
    viewOptionsTemplate: TemplateRef<unknown> | null = null,
    customLoad?: () => Promise<unknown>,
    customSave?: (state: unknown) => void
  ): MEPGridOptions {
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
      currencySymbol: this.regionService.getCurrencySymbolBasedOnRegion(this.applicationSettingsApi.region()),
      noDataInfoGraphic: {
        imageSrc: '',
        title: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.noDataTitle'),
        message: '',
        messageTemplate: messageTemplate,
        showOnlyOnInitialLoad: false,
      },
      showContextMenu: true,
      showSortMenuItems: true,
    });

    this.setupToolbarOptions(options, downloadBidBreakdownTemplate, viewSelectorTemplate, viewOptionsTemplate);
    if (customLoad && customSave) {
      options.stateStoring = { enabled: true, type: 'custom', customLoad, customSave };
    }
    return options;
  }

  private setupToolbarOptions(
    options: MEPGridOptions,
    downloadBidBreakdownTemplate: TemplateRef<unknown> | null,
    viewSelectorTemplate: TemplateRef<unknown> | null,
    viewOptionsTemplate: TemplateRef<unknown> | null
  ): void {
    options.toolbarOptions.visible = true;
    options.toolbarOptions.showColumnPicker = true;
    options.toolbarOptions.columnPickerLocation = 'right';

    options.toolbarOptions.items = [
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'downloadBidBreakdown',
        location: 'after',
        dataProductId: 'downloadBidBreakdownButton',
        htmlTemplateRef: downloadBidBreakdownTemplate,
        tooltipText: this.translocoService.translate(`${featureScopeName}.export.downloadTooltip`),
        disabled: false,
      },
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'selectView',
        location: 'after',
        htmlTemplateRef: viewSelectorTemplate,
      },
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'viewMenus',
        location: 'after',
        htmlTemplateRef: viewOptionsTemplate,
      },
      {
        ...defaultCustomButtonToolbarItem,
        visible: true,
        id: 'allocateCost',
        text: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.allocateCost'),
        tooltipText: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.allocateCostTooltip'),
        templateCssClass: 'theme-button-primary-outline',
        itemClicked: () => {
          this.router.navigate(['/estimate-closeout/cost-allocation']);
        },
      },
    ];
  }
}
