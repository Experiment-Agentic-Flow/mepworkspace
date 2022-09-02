import { TranslocoService } from '@ngneat/transloco';
import { Input, OnDestroy } from '@angular/core';
import { OrderListGridColumnDefinition } from './configuration/order-list-grid-column-definition';
import { OrderListGridConfig } from './configuration/order-list-grid-config';
import { Component, OnInit } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Subject } from 'rxjs';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';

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

  @Input() isProducNameVisible: boolean;
  private unsubscribe$ = new Subject();
  gridOptions: MEPGridOptions;

  constructor(
    private gridConfig: OrderListGridConfig,
    private columnDefinition: OrderListGridColumnDefinition,
    private translocoService: TranslocoService,
    private ordersTranslocoLoadService: OrdersTranslocoLoadService,
  ) { }

  ngOnInit(): void {
      this.ordersTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
        this.columnDefinition.isProducNameVisible = this.isProducNameVisible;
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
    this.gridOptions.noDataText = `${this.translocoService.translate('orders.orderListGrid.noData')}`
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
