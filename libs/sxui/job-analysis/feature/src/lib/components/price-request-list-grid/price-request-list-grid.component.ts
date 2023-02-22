import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import mockData from './../../assets/json/mockdata.json';
import { defaultMEPGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { PriceRequestListGridConfig } from './configuration/price-request-list-grid-config';
import { PriceRequestListGridColumnDefinition } from './configuration/price-request-list-grid-column-definition';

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

  constructor(private gridConfig: PriceRequestListGridConfig, private translocoService: TranslocoService) {}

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
      });
  }
}
