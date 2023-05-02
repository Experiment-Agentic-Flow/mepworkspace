import { Component } from '@angular/core';
import mockData from './../../assets/json/mockdata.json';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { PriceFileProcessing } from '@hcworkspace/sxui/price-file-processing/model';

@Component({
  selector: 'mep-price-file-processing-list-grid',
  templateUrl: './price-file-processing-list-grid.component.html',
  styleUrls: ['./price-file-processing-list-grid.component.scss']
})
export class PriceFileProcessingListGridComponent {
  priceFileProcessingListDataSource: DataSource;
  priceFileProcessingList:PriceFileProcessing[] = mockData.priceFileProcessingMockData;

  constructor() {
    this.priceFileProcessingListDataSource = new DataSource({
    store: new ArrayStore({
      key: 'id',
      data: this.priceFileProcessingList,
    }),
  });};

}
