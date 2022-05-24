import { Component, OnInit } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { OrderItemsGridConfig } from './configuration/order-items-grid.config';
import { OrderItemsGridColumnDefinitions } from './configuration/order-items-grid-column-definitions';
import { OrderItemModel } from '@hcworkspace/sxui/procurement-projects/model';

@Component({
  selector: 'mep-order-items',
  templateUrl: './order-items.component.html',
  styleUrls: ['./order-items.component.scss'],
  providers: [OrderItemsGridConfig, OrderItemsGridColumnDefinitions],
})
export class OrderItemsComponent implements OnInit {
  readonly translationBaseSelector = 'procurementProjects.projectDetails.orders.orderItems';
  gridOptions: MEPGridOptions;
  private readonly mockDataSource: OrderItemModel[] = [
    {
      orderItemId: '1',
      orderItemDescription: 'Copper Cable KNX Switches',
      orderItemSize: 'M',
      orderItemPrice: 12000,
      orderItemQty: 100,
    },
    {
      orderItemId: '2',
      orderItemDescription: 'Sanitary pipe installer hub',
      orderItemSize: 'XL',
      orderItemPrice: 18000,
      orderItemQty: 10,
    },
    {
      orderItemId: '3',
      orderItemDescription: 'Heating pump for home built-in floor',
      orderItemSize: 'S',
      orderItemPrice: 2400,
      orderItemQty: 1,
    },
    {
      orderItemId: '4',
      orderItemDescription: 'Smart ventilation system hub connectors',
      orderItemSize: 'L',
      orderItemPrice: 9500,
      orderItemQty: 20,
    },
  ];

  constructor(private gridConfig: OrderItemsGridConfig) {}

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
