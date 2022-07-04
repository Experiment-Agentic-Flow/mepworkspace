import { Component, OnDestroy, OnInit } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { Column } from 'devextreme/ui/data_grid';
import { TranslocoService } from '@ngneat/transloco';
import cloneDeep from 'lodash/cloneDeep';
import {
  createExtensionMethods,
  createScrollOptions,
  MEPGridOptions,
  redCellNotificationOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { OrderItemsGridConfig } from './configuration/order-items-grid.config';
import { OrderItemsGridColumnDefinitions } from './configuration/order-items-grid-column-definitions';
import { defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';

@Component({
  selector: 'mep-sxui-order-items',
  templateUrl: './order-items.component.html',
  styleUrls: ['./order-items.component.scss'],
  providers: [OrderItemsGridConfig, OrderItemsGridColumnDefinitions],
})
export class OrderItemsComponent implements OnInit, OnDestroy {
  readonly translationBaseSelector = 'orders.orderItems';
  gridOptions: MEPGridOptions;
  selectedRow$: BehaviorSubject<any> = new BehaviorSubject(null);

  private unsubscribe$ = new Subject();

  constructor(
    private gridConfig: OrderItemsGridConfig,
    private ordersColumnsDefinitions: OrderItemsGridColumnDefinitions,
    private translocoService: TranslocoService,
    private ordersFacade: OrdersFacade,
    private ordersTranslocoLoadService: OrdersTranslocoLoadService
  ) {}

  ngOnInit(): void {
    this.ordersTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupGridOptions();
      this.setupToolbar();

      this.ordersFacade.orderLines$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedOrderLines) => {
        this.gridOptions.dataSource = cloneDeep(selectedOrderLines);
      });
    });
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.height = '500px';
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.onSelectionChanged = this.onSelectionChanged;
    this.gridOptions.width = '100%';
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      mode: 'virtual',
      rowRenderingMode: 'virtual',
    });
    this.gridOptions.extensionMethods = createExtensionMethods({
      showCellNotification: this.showCellNotification,
    });
  }

  onSelectionChanged = (event) => {
    this.selectedRow$.next(event.selectedRowsData[0]);
  };

  private showCellNotification = (cell: { data?: any; column?: Column }) => {
    switch (cell.column.dataField) {
      case this.ordersColumnsDefinitions.quantity.dataField:
        return this.showQuantityCellNotification(cell);
    }
  };

  private showQuantityCellNotification = (cell) => {
    const notification = redCellNotificationOptions;
    notification.tooltip = this.translocoService.translate(`${this.translationBaseSelector}.quantityTooltip`);
    notification.visible = !(cell.data[cell.column.dataField] > 0);
    return notification;
  };

  private setupToolbar() {
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        id: 'order-items-delete-item',
        disableItem$: this.selectedRow$.pipe(map((value) => value === null)),
        tooltipText$: this.selectedRow$.pipe(
          map((value) =>
            this.translocoService.translate(
              `${this.translationBaseSelector}.deleteIconTooltip.${value === null ? 'disabled' : 'enabled'}`
            )
          )
        ),
      },
    ];
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
