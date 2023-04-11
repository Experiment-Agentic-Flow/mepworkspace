import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import mockData from '../../assets/json/mockdata.json'
import { QuoteAndOrder } from '@hcworkspace/sxui/quotes-and-orders/model';

@Component({
  selector: 'mep-quotes-and-orders-details',
  templateUrl: './quotes-and-orders-details.component.html',
  styleUrls: ['./quotes-and-orders-details.component.scss'],
})
export class QuotesAndOrdersDetailsComponent implements OnInit {

  ordersDetailsListDataSource: DataSource;
  ordersDetailsList: any[] = mockData.orderDetailsTableMockData;
  breadcrumbList: Breadcrumb[] = [];
  isDrawerOpen: Boolean = false;
  detailsObj: QuoteAndOrder;
  basePath: string = '/assets/images/';

  ngOnInit(): void {
  }

  constructor(private router: Router, private translocoService: TranslocoService) {
    this.ordersDetailsListDataSource = new DataSource({
      store: new ArrayStore({
        key: 'upc',
        data: this.ordersDetailsList,
      }),
      requireTotalCount: true,
    });
    this.breadcrumbList = this.router.getCurrentNavigation()?.extras?.state?.breadCrumbs;

    if (!this.breadcrumbList) {
      this.breadcrumbList = JSON.parse(localStorage.getItem('breadCrumbs'));
    }

    this.detailsObj = this.router.getCurrentNavigation()?.extras?.state?.data;

    if(!this.detailsObj){
      this.detailsObj=JSON.parse(localStorage.getItem('detailsObj'));
    }
  }

  getDetailsViewTitle() {
    const requestType: string=this.detailsObj.requestType;
    if (requestType === 'Order') {
      return this.translocoService?.translate(`quotesAndOrders.quotesAndOrdersListGrid.orderDetails`);
    } else {
      return this.translocoService?.translate(`quotesAndOrders.quotesAndOrdersListGrid.quoteDetails`);
    }
  }

  NavigateToQuotesAndOrdersGrid() {
    this.router.navigate(['/quotesAndOrders']);
  } 

  getDetailsDrawerImg() {
    if (this.isDrawerOpen) {
      return this.basePath + 'drawer-close.svg';
    } else {
      return this.basePath + 'drawer-open.svg';
    }
  }

  onDetailsDrawerIconClick() {
    this.isDrawerOpen = !this.isDrawerOpen
  }
}
