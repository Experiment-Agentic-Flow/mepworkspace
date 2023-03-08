import { Component } from '@angular/core';
import { PriceRequestDetails } from '@hcworkspace/sxui/job-analysis/model';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import mockData from './../../assets/json/mockdata.json';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'mep-price-request-details-list-grid',
  templateUrl: './price-request-details-list-grid.component.html',
  styleUrls: ['./price-request-details-list-grid.component.scss']
})
export class PriceRequestDetailsListGridComponent {

  priceRequestDetailsDataSource: DataSource;
  priceRequestDetails: PriceRequestDetails[]=mockData.priceRequestDetailMockData;
  breadcrumbList:Breadcrumb[] =  [];
  constructor(private router: Router){
    this.priceRequestDetailsDataSource=new DataSource({
      store:new ArrayStore({
        key:'qty',
        data:this.priceRequestDetails,
      }),
      requireTotalCount: true,
    })
    this.breadcrumbList = this.router.getCurrentNavigation()?.extras?.state?.breadCrumbs;
    if(!this.breadcrumbList) {
      this.breadcrumbList = JSON.parse(localStorage.getItem('breadCrumbs'));
    }
  }

  getTranslation(count:number){
    return count > 1 ? 'items' : 'item'
  }
}
