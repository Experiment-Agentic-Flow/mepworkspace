import { Component } from '@angular/core';
import { PriceRequestDetails } from '@hcworkspace/sxui/job-analysis/model';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import mockData from './../../assets/json/mockdata.json';

@Component({
  selector: 'mep-price-request-details-list-grid',
  templateUrl: './price-request-details-list-grid.component.html',
  styleUrls: ['./price-request-details-list-grid.component.scss']
})
export class PriceRequestDetailsListGridComponent {

  priceRequestDetailsDataSource: DataSource;
  priceRequestDetails: PriceRequestDetails[]=mockData.priceRequestDetailMockData;
  
  constructor(){
    this.priceRequestDetailsDataSource=new DataSource({
      store:new ArrayStore({
        key:'qty',
        data:this.priceRequestDetails,
      }),
      requireTotalCount: true,
    })
  }

  getTranslation(count:number){
    return count > 1 ? 'items' : 'item'
  }
}
