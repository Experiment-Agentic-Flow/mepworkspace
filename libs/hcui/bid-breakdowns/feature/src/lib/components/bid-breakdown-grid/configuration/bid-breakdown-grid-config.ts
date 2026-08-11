import { inject, Injectable, Signal, TemplateRef } from '@angular/core';
import { Router } from '@angular/router';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { createGridOptions, MEPColumnOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  defaultCustomButtonToolbarItem,
  defaultCustomHtmlToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { FeatureFlags } from '../../../bidbreakdown-flags';
import { featureScopeName } from '../../../transloco.scope';
import { BidBreakdownGridColumnDefinition } from './bid-breakdown-grid-column-definition';

@Injectable()
export class BidBreakdownGridConfig {
  private readonly columnDefinitions = inject(BidBreakdownGridColumnDefinition);
  private readonly regionService = inject(RegionService);
  private readonly applicationSettingsApi = inject(ApplicationSettingsApi);
  private readonly translocoService = inject(TranslocoService);
  private readonly translocoLocaleService = inject(TranslocoLocaleService);
  private readonly router = inject(Router);
  private readonly featureFlagsApi = inject(FeatureFlagsApi);

  private readonly bidBreakdownEditSettingsPhase2Enabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_EditBidBreakdownSettings_Phase2
  );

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
    const currencySymbol = this.regionService.getCurrencySymbolBasedOnRegion(this.applicationSettingsApi.region());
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
      currencySymbol: currencySymbol,
      noDataInfoGraphic: {
        imageSrc: '',
        title: this.translocoService.translate('bidBreakdownFeature.bidBreakdownGrid.noDataTitle'),
        message: '',
        messageTemplate: messageTemplate,
        showOnlyOnInitialLoad: false,
      },
      summary: {
        totalItems: this.getTotalSummaryItems(currencySymbol),
      },
      showContextMenu: true,
      showSortMenuItems: true,
    });

    this.setupToolbarOptions(options, downloadBidBreakdownTemplate, viewSelectorTemplate, viewOptionsTemplate);
    if (customLoad && customSave) {
      options.stateStoring = { enabled: true, type: 'custom', customLoad, customSave };
    }

    options.masterDetail = { enabled: true, template: 'bidBreakdownItemGridTemplate' };
    options.keyExpr = 'id';
    return options;
  }

  private getTotalSummaryItems(currencySymbol: string) {
    const columns = this.columnDefinitions.getColumns();
    const numericColumns = columns.filter((column) => column.dataField && column.dataType === 'number');

    const phase2Enabled = this.bidBreakdownEditSettingsPhase2Enabled();
    const totalsRowKey = phase2Enabled ? 'revisedTotals' : 'totals';
    const summaryItems = [...this.buildSummaryRow(totalsRowKey, numericColumns, currencySymbol)];

    if (phase2Enabled) {
      summaryItems.push(...this.buildSummaryRow('remainder', numericColumns, currencySymbol));
      summaryItems.push(...this.buildSummaryRow('finalPrice', numericColumns, currencySymbol));
    }
    return summaryItems;
  }

  private buildSummaryRow(
    summaryRowKey: 'totals' | 'revisedTotals' | 'remainder' | 'finalPrice',
    numericColumns: MEPColumnOptions[],
    currencySymbol: string
  ) {
    const labelItem = {
      column: 'description',
      showInColumn: 'description',
      summaryType: 'sum' as const,
      name: `${summaryRowKey}Label`,
      cssClass: 'summary-row-label',
      customizeText: () =>
        this.translocoService.translate(`bidBreakdownFeature.bidBreakdownGrid.totals.${summaryRowKey}`),
    };

    const valueItems = numericColumns.map((column) => {
      const decimals = column.cellTemplate === 'precisionThreeCell' ? 3 : 2;
      const currencySymbolPrefix = column.headerCellTemplate === 'currencyHeaderCell' ? currencySymbol : '';

      return {
        column: column.dataField,
        showInColumn: column.dataField,
        summaryType: 'sum' as const,
        name: `${summaryRowKey}_${column.dataField}`,
        customizeText: ({ value }: { value?: number | null }) => {
          if (!value) return '';
          const formattedValue = this.formatNumberWithLocale(value, decimals);
          return `${currencySymbolPrefix}${formattedValue}`;
        },
      };
    });

    return [labelItem, ...valueItems];
  }

  private formatNumberWithLocale(value: number, decimals: number): string {
    return this.translocoLocaleService.localizeNumber(value, 'decimal', undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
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
