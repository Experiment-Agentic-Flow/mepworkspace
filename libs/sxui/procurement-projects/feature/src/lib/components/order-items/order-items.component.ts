import { Component, OnInit, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { OrderItemGridConfig } from './configuration/order-item-grid.config';
import { OrderItemsGridColumnDefinitions } from './configuration/order-items-grid-column-definitions';
import { OrderItemModel } from '@hcworkspace/sxui/procurement-projects/model';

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
  private readonly mockDataSource: OrderItemModel[] = [
    {
      orderItemId: 'asdsad',
      orderItemDescription: 'item1',
      orderItemSize: 'size1',
      orderItemPrice: 123213,
      orderItemQty: 123,
    },
  ];

  constructor(
    private gridConfig: OrderItemGridConfig,
    private gridColumnsDefinition: OrderItemsGridColumnDefinitions,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.setupGridOptions();
    this.gridOptions.dataSource = this.mockDataSource;
  }

  private setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.height = '500px';
    this.gridOptions.editing.mode = 'cell';
  }
}
