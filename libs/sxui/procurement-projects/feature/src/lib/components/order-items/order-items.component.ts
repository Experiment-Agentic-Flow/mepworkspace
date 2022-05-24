import { Component, OnInit, ViewChild } from '@angular/core';
import {
  createExtensionMethods,
  createMEPCellNotification,
  MEPGridComponent,
  MEPGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { OrderItemGridConfig } from './configuration/order-item-grid.config';
import { OrderItemsGridColumnDefinitions } from './configuration/order-items-grid-column-definitions';
import { OrderItemModel } from '@hcworkspace/sxui/procurement-projects/model';
import { Column } from 'devextreme/ui/data_grid';

@Component({
  selector: 'mep-order-items',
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
      orderItemId: 'asdsad',
      orderItemDescription: 'item1',
      orderItemSize: 'size1',
      orderItemPrice: 123213,
      orderItemQty: 123,
    },
    {
      orderItemId: 'asdsad',
      orderItemDescription: 'item2',
      orderItemSize: 'size2',
      orderItemPrice: 123213,
      orderItemQty: 0,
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
      case this.ordersColumnsDefinitions.orderItemQty.dataField:
        return this.showQtyCellNotification(cell);
    }
  };

  private showQtyCellNotification = (cell) => {
    return createMEPCellNotification({
      iconMode: 'image',
      iconImageUrl: 'assets/shared/images/priority-amber.svg',
      tooltip: this.translocoService.translate(`${this.translationBaseSelector}.qtyTooltip`),
      visible: !(cell.data[cell.column.dataField] > 0),
      notificationCssClass: 'notification amber-notification',
    });
  };
}
