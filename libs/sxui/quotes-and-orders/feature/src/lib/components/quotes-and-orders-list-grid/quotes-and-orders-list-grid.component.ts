import { Component } from '@angular/core';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import mockData from './../../assets/json/mockdata.json';
import { QuoteAndOrder } from '@hcworkspace/sxui/quotes-and-orders/model';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-quotes-and-orders-list-grid',
  templateUrl: './quotes-and-orders-list-grid.component.html',
  styleUrls: ['./quotes-and-orders-list-grid.component.scss'],
})
export class QuotesAndOrdersListGridComponent {
  quotesAndOrdersListDataSource: DataSource;
  quotesAndOrdersList: QuoteAndOrder[] = mockData.quotesAndOrdersSummaryMockData;

  constructor(private router: Router) {
    this.quotesAndOrdersListDataSource = new DataSource({
      store: new ArrayStore({
        key: 'requestId',
        data: this.quotesAndOrdersList,
      }),
    });
  }

  onRowDoubleClick() {
    this.router.navigate(['/quotesAndOrders/details']);
  }
}
