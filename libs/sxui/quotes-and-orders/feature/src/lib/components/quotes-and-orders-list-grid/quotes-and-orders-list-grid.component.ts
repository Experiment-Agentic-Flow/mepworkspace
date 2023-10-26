import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import mockData from './../../assets/json/mockdata.json';
import { QuoteAndOrder } from '@hcworkspace/sxui/quotes-and-orders/model';
import { Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
import { MEPGridComponent, MEPGridOptions, defaultMEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { QuotesAndOrdersListGridConfig } from './configuration/quotes-and-orders-list-grid-config';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { QuotesAndOrdersListGridColumnDefinition } from './configuration/quotes-and-orders-list-grid-column-definition';
import { DxDataGridComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-quotes-and-orders-list-grid',
  templateUrl: './quotes-and-orders-list-grid.component.html',
  styleUrls: ['./quotes-and-orders-list-grid.component.scss'],
  providers: [QuotesAndOrdersListGridConfig, QuotesAndOrdersListGridColumnDefinition],
})
export class QuotesAndOrdersListGridComponent implements OnInit, AfterViewInit {
  quotesAndOrdersListDataSource: DataSource;
  quotesAndOrdersList: QuoteAndOrder[] = mockData.quotesAndOrdersSummaryMockData;
  gridOptions: MEPGridOptions = defaultMEPGridOptions;
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @ViewChild('grid') dxGrid: DxDataGridComponent;
  private countOrders: MEPToolbarItem = {
    text: 'Orders',
    location: 'before',
    cssClass: 'countOrders',
  };

  constructor(
    private router: Router,
    private translocoService: TranslocoService,
    private gridConfig: QuotesAndOrdersListGridConfig
  ) {}

  ngOnInit() {
    this.quotesAndOrdersListDataSource = new DataSource({
      store: new ArrayStore({
        key: 'requestId',
        data: this.quotesAndOrdersList,
      }),
    });

    this.gridOptions.dataSource = this.quotesAndOrdersListDataSource;
    this.setupGridOptions();
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.remoteOperations = false;
    this.gridOptions.allowColumnResizing = true;
    this.gridOptions.allowColumnReordering = false;
    this.gridOptions.rowAlternationEnabled = false;
    this.gridOptions.showBorders = true;
    this.gridOptions.showColumnLines = true;
    this.gridOptions.columnAutoWidth = true;
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.scrolling.columnRenderingMode = 'standard';
    this.gridOptions.scrolling.mode = 'standard';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.paging.enabled = true;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.showColumnPicker = true;
    this.gridOptions.headerFilter = {
      visible: true,
      texts: { ok: `${this.translocoService.translate('quotesAndOrders.quotesAndOrdersListGrid.apply')}` },
    };
    this.gridOptions.noDataText = `${this.translocoService.translate(
      'quotesAndOrders.quotesAndOrdersListGrid.noData'
    )}`;

    this.gridOptions.onRowDblClick = this.onRowDoubleClick.bind(this);
    this.gridOptions.onContentReady = (e) => {
      this.countOrders.text = `${e.component.getDataSource().items().length} Orders`;
    };
  }

  ngAfterViewInit() {
    if (this.mepGrid?.dxGrid?.instance) {
      this.mepGrid.dxGrid.instance.clearFilter();
    }
  }

  onRowDoubleClick(event) {
    const breadCrumbs = [
      {
        id:'quotesAndOrdersLink',
        name: this.translocoService?.translate(`quotesAndOrders.quotesAndOrdersListGrid.quotes&Orders`),
        path: '/quotesAndOrders',
      },
      {
        id: 'orderOrQuoteId',
        name: `${event.data.requestType} ${event.data.requestId}`,
        path: '',
      },
    ]
    localStorage.setItem('breadCrumbs', JSON.stringify(breadCrumbs))
    localStorage.setItem('orderOrQuoteDetails', JSON.stringify(event.data))
    this.router.navigate(['/quotesAndOrders/details'], {
      state: {
        breadCrumbs: breadCrumbs,
        data:event.data
      },
    });
  }
}
