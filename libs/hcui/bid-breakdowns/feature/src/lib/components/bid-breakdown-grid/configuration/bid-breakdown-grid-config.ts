import { inject, Injectable, TemplateRef } from '@angular/core';
import { Router } from '@angular/router';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { createGridOptions, MEPColumnOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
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
      name: this.translocoService.translate(`${featureScopeName}.views.allActiveProperties`),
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
      summary: {
        totalItems: this.getTotalSummaryItems(),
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

  private getTotalSummaryItems() {
    const columns = this.columnDefinitions.getColumns();
    const numericColumns = columns.filter((column) => column.dataField && column.dataType === 'number');

    return [
      ...this.buildSummaryRow('revisedTotals', numericColumns),
      ...this.buildSummaryRow('remainder', numericColumns),
      ...this.buildSummaryRow('finalPrice', numericColumns),
    ];
  }

  private buildSummaryRow(
    summaryRowKey: 'revisedTotals' | 'remainder' | 'finalPrice',
    numericColumns: MEPColumnOptions[]
  ) {
    const labelItem = {
      column: 'description',
      showInColumn: 'description',
      summaryType: 'sum' as const,
      name: `${summaryRowKey}Label`,
      cssClass: 'summary-row-label',
      customizeText: () => this.translocoService.translate(`bidBreakdownFeature.bidBreakdownGrid.totals.${summaryRowKey}`),
    };

    const valueItems = numericColumns.map((column) => ({
      column: column.dataField,
      showInColumn: column.dataField,
      summaryType: 'sum' as const,
      name: `${summaryRowKey}_${column.dataField}`,
      customizeText: () => '0',
    }));

    return [labelItem, ...valueItems];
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
        tooltipTargetSelector: '#downloadBidBreakdownButton',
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
