import { Component, OnInit } from '@angular/core';
import mockData from './../../assets/json/mockdata.json';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { PriceFileProcessing, PriceFileUploadPopupRequest } from '@hcworkspace/sxui/price-file-processing/model';
import { PriceFileProcessingFacade } from '@hcworkspace/sxui/price-file-processing/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-price-file-processing-list-grid',
  templateUrl: './price-file-processing-list-grid.component.html',
  styleUrls: ['./price-file-processing-list-grid.component.scss'],
})
export class PriceFileProcessingListGridComponent implements OnInit {
  priceFileProcessingListDataSource: DataSource;
  priceFileProcessingList:PriceFileProcessing[] = mockData.priceFileProcessingMockData;
  isPriceFileUploadPopupVisible$: Observable<boolean>;

  constructor(private priceFileProcessingFacade: PriceFileProcessingFacade) {
    this.priceFileProcessingListDataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this.priceFileProcessingList,
      }),
    });
  }

  ngOnInit() {
    this.isPriceFileUploadPopupVisible$ = this.priceFileProcessingFacade.isPriceFileUploadPopupVisible$;
  }

  onUploadClick() {
    const priceFileUploadPopupRequest: PriceFileUploadPopupRequest = {
      flag: true
    };
    this.priceFileProcessingFacade.openPriceFileUploadPopUp(priceFileUploadPopupRequest);
  }
}

