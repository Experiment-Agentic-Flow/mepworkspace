import { OnChanges } from '@angular/core';
import { OrderSummaryResponse } from '@hcworkspace/sxui/orders/model';
import { TranslocoService } from '@ngneat/transloco';
import { Input, OnDestroy } from '@angular/core';
import { OrderListGridColumnDefinition } from './configuration/order-list-grid-column-definition';
import { OrderListGridConfig } from './configuration/order-list-grid-config';
import { Component, OnInit } from '@angular/core';
import { defaultMEPGridOptions, MEPGridOptions, MEPToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import { Subject } from 'rxjs';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { defaultLabelToolbarItem, defaultLinkWithImageToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';

@Component({
  selector: 'mep-sxui-order-list-grid',
  templateUrl: './order-list-grid.component.html',
  styleUrls: ['./order-list-grid.component.scss'],
  providers: [OrderListGridConfig, OrderListGridColumnDefinition],
})
export class OrderListGridComponent implements OnInit, OnDestroy, OnChanges {
  @Input() orderSummaries: OrderSummaryResponse[];
  @Input() defaultConfiguration = true;
  @Input() hiddenProjectColumn = true;

  private unsubscribe$ = new Subject();
  gridOptions: MEPGridOptions = defaultMEPGridOptions;

  isDataLoaded = false;
  initialLoadDone = false;
  hasOrder: boolean;
  dxGrid: DxDataGridComponent;

  constructor(
    private gridConfig: OrderListGridConfig,
    private translocoService: TranslocoService,
    private ordersTranslocoLoadService: OrdersTranslocoLoadService
  ) {}

  ngOnInit(): void {
    this.ordersTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupGridOptions();
      this.removeProjectNameColumn();
    });
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.height = '100%';
    this.gridOptions.width = '100%';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.onContentReady = this.setLoadingDone;
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.headerFilter = {
      visible: this.defaultConfiguration,
    };
    this.gridOptions.pager.visible = this.defaultConfiguration;
    this.gridOptions.paging.enabled = this.defaultConfiguration;
    this.gridOptions.searchPanel.visible = this.defaultConfiguration;
    this.gridOptions.toolbarOptions = {
      visible: true,
      items: [
        {
          ...defaultLabelToolbarItem,
          id: 'quotesAndOrdersCardTitle',
          text: this.translocoService.translate('orders.orderListGrid.title'),
          location: 'before',
          visible: !this.defaultConfiguration
        },
        {
          ...defaultLinkWithImageToolbarItem,
          id: 'showAllQuotesAndOrders',
          location: 'after',
          imageSrc: 'assets/icons/show-all.svg',
          text: this.translocoService.translate('orders.orderListGrid.showAll'),
          visible: !this.defaultConfiguration,
          url: '/orders/quoteandorderlist'
        }
      ]
    } as MEPToolbarOptions,
    this.gridOptions.noDataText = `${this.translocoService.translate('orders.orderListGrid.noData')}`;
  }

  setLoadingDone = () => {
    if (!this.initialLoadDone) {
      this.isDataLoaded = true;
    } else {
      this.isDataLoaded = false;
    }

    this.initialLoadDone = true;
  };

  removeProjectNameColumn(): void {
    if (this.hiddenProjectColumn) {
      this.gridOptions.columns = this.gridOptions.columns.filter(
        (column) => column.dataField !== this.gridConfig.columnDefinitions.projectName.dataField
      );
    }
  }

  ngOnChanges(): void {
    this.hasOrder = this.orderSummaries?.length > 0;
    if (!this.hasOrder) {
      this.setLoadingDone();
    }

    this.gridOptions.dataSource = this.orderSummaries;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
