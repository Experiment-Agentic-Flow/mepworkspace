import { TranslocoService } from '@ngneat/transloco';
import { OnDestroy } from '@angular/core';
import { OrderListGridColumnDefinition } from './configuration/order-list-grid-column-definition';
import { OrderListGridConfig } from './configuration/order-list-grid-config';
import { Component, OnInit } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Subject } from 'rxjs';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import * as $ from 'jquery';

@Component({
  selector: 'mep-sxui-order-list-grid',
  templateUrl: './order-list-grid.component.html',
  styleUrls: ['./order-list-grid.component.scss'],
  providers:[
    OrderListGridConfig,
    OrderListGridColumnDefinition
  ]
})
export class OrderListGridComponent implements OnInit, OnDestroy {

  private unsubscribe$ = new Subject();
  gridOptions: MEPGridOptions;

  constructor(
    private gridConfig: OrderListGridConfig,
    private translocoService: TranslocoService,
    private ordersTranslocoLoadService: OrdersTranslocoLoadService,
  ) { }

  ngOnInit(): void {
      this.ordersTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
        this.setupGridOptions();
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
    this.gridOptions.onContentReady = (event) => {
      this.addNoDataText(event);
    }
  }

  private addNoDataText(event: any) {
    const noDataSpan = $(event.component.element()).find('.dx-datagrid-nodata');

    if (noDataSpan.length > 0) {
      const replaceNoDataSpan = document.createElement('span');
      replaceNoDataSpan.id = 'noDataSpan';
      replaceNoDataSpan.append(
        `${this.translocoService.translate('orders.orderListGrid.noData')}`
      );

      setTimeout(() => {
        noDataSpan.html(replaceNoDataSpan);
      }, 100);
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
