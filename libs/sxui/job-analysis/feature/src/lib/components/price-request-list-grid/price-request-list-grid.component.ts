import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import mockData from './../../assets/json/mockdata.json';
import { defaultMEPGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { PriceRequestListGridConfig } from './configuration/price-request-list-grid-config';
import { PriceRequestListGridColumnDefinition } from './configuration/price-request-list-grid-column-definition';
import { NumberTypes, TranslocoLocaleService } from '@ngneat/transloco-locale';

@Component({
  selector: 'mep-price-request-list-grid',
  templateUrl: './price-request-list-grid.component.html',
  styleUrls: ['./price-request-list-grid.component.scss'],
  providers: [PriceRequestListGridConfig, PriceRequestListGridColumnDefinition],
})
export class PriceRequestListGridComponent implements OnInit {
  priceRequestList = mockData.jobAnalysisMockData;
  filteredPriceRequestList: any[];
  gridOptions: MEPGridOptions = defaultMEPGridOptions;

  constructor(
    private gridConfig: PriceRequestListGridConfig,
    private translocoService: TranslocoService,
    private priceRequestListGridColumnDefinition: PriceRequestListGridColumnDefinition,
    private translocoLocaleService: TranslocoLocaleService
  ) {}

  ngOnInit(): void {
    this.setupGridOptions();
  }

  setupGridOptions(): void {
    this.translocoService
      .selectTranslate('jobAnalysis.jobAnalysisListGrid.noData')
      .subscribe((translatedNoDataText) => {
        this.gridOptions = this.gridConfig.getGridOptions();
        this.gridOptions.editing!.mode = 'cell';
        this.gridOptions.wordWrapEnabled = true;
        this.gridOptions.height = '100%';
        this.gridOptions.width = '100%';
        this.gridOptions.scrolling!.showScrollbar = 'onHover';
        this.gridOptions.noDataText = translatedNoDataText;
        this.gridOptions.dataSource = this.priceRequestList;
        this.gridOptions.summary = this.setupSummaryTotals();
      });
  }

  private setupSummaryTotals() {
    return {
      totalsLabelText: `${this.priceRequestList.length} ${this.translocoService.translate(
        this.getTranslation(this.priceRequestList.length)
      )}`,
      totalItems: [
        {
          alignByColumn: true,
          column: this.priceRequestListGridColumnDefinition.items.dataField,
          summaryType: 'sum',
          customizeText: (e) => e.value,
        },
        {
          alignByColumn: true,
          column: this.priceRequestListGridColumnDefinition.mainItem.dataField,
          summaryType: 'sum',
          customizeText: (e) => e.value,
        },
        {
          alignByColumn: true,
          column: this.priceRequestListGridColumnDefinition.altOnly.dataField,
          summaryType: 'sum',
          customizeText: (e) => e.value,
        },
        {
          alignByColumn: true,
          column: this.priceRequestListGridColumnDefinition.noPrice.dataField,
          summaryType: 'sum',
          customizeText: (e) => e.value,
        },
        {
          alignByColumn: true,
          column: this.priceRequestListGridColumnDefinition.noMatch.dataField,
          summaryType: 'sum',
          customizeText: (e) => e.value,
        },
      ],
    };
  }

  getTranslation = (count: number) => {
    if (count > 1) {
      return 'jobs';
    } else {
      return 'job';
    }
  };

  private localizeNumber = (
    value: any,
    type: NumberTypes,
    minimumFractionDigits: number,
    maximumFractionDigits: number
  ) => {
    return this.translocoLocaleService.localizeNumber(value, type, undefined, {
      minimumFractionDigits,
      maximumFractionDigits,
    });
  };
}
