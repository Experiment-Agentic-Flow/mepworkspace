import { Component, OnInit, ViewChild } from '@angular/core';
import {
  createExtensionMethods,
  MEPGridComponent,
  MEPGridOptions,
  redCellNotificationOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { OrderItemGridConfig } from './configuration/order-item-grid.config';
import { OrderItemsGridColumnDefinitions } from './configuration/order-items-grid-column-definitions';
import { OrderItemModel } from '@hcworkspace/sxui/procurement-projects/model';
import { Column } from 'devextreme/ui/data_grid';

@Component({
  selector: 'mep-sxui-order-items',
  templateUrl: './order-items.component.html',
  styleUrls: ['./order-items.component.scss'],
  providers: [OrderItemGridConfig, OrderItemsGridColumnDefinitions],
})
export class OrderItemsComponent implements OnInit {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  readonly translationBaseSelector = 'procurementProjects.projectDetails.orders.orderItems';
  gridOptions: MEPGridOptions;
  private mockDataSource: OrderItemModel[] = [
    {
      id: 'asdsad',
      itemDescription: 'item1',
      size: 'size1',
      price: 123213,
      quantity: 123,
    },
    {
      id: 'asdsad',
      itemDescription: 'item2',
      size: 'size2',
      price: 123213,
      quantity: 0,
    },
  ];

  constructor(
    private gridConfig: OrderItemGridConfig,
    private ordersColumnsDefinitions: OrderItemsGridColumnDefinitions,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.setupGridOptions();
    this.gridOptions.dataSource = this.mockDataSource;
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.height = '500px';
    this.gridOptions.extensionMethods = createExtensionMethods({
      showCellNotification: this.showCellNotification,
    });
  }

  private showCellNotification = (cell: { data?: any; column?: Column }) => {
    switch (cell.column.dataField) {
      case this.ordersColumnsDefinitions.quantity.dataField:
        return this.showQtyCellNotification(cell);
    }
  };

  showQtyCellNotification = (cell) => {
    const notification = redCellNotificationOptions;
    notification.tooltip = this.translocoService.translate(`${this.translationBaseSelector}.qtyTooltip`);
    notification.visible = !(cell.data[cell.column.dataField] > 0);
    return notification;
  };
}
