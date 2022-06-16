import { Component, OnInit } from '@angular/core';
import {
  createExtensionMethods,
  createScrollOptions,
  MEPGridOptions,
  redCellNotificationOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { OrderItemsGridConfig } from './configuration/order-items-grid.config';
import { OrderItemsGridColumnDefinitions } from './configuration/order-items-grid-column-definitions';
import { OrderItemModel } from '@hcworkspace/sxui/procurement-projects/model';
import { Column } from 'devextreme/ui/data_grid';
import { TranslocoService } from '@ngneat/transloco';
import { defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'mep-sxui-order-items',
  templateUrl: './order-items.component.html',
  styleUrls: ['./order-items.component.scss'],
  providers: [OrderItemsGridConfig, OrderItemsGridColumnDefinitions],
})
export class OrderItemsComponent implements OnInit {
  readonly translationBaseSelector = 'procurementProjects.projectDetails.orders.orderItems';
  gridOptions: MEPGridOptions;
  selectedRow$: BehaviorSubject<any> = new BehaviorSubject(null);
  private mockDataSource: OrderItemModel[] = [
    {
      id: '1',
      itemDescription: 'Copper Cable KNX Switches',
      size: 'M',
      price: 12000,
      quantity: 100,
    },
    {
      id: '2',
      itemDescription: 'Sanitary pipe installer hub',
      size: 'XL',
      price: 18000,
      quantity: 10,
    },
    {
      id: '3',
      itemDescription: 'Heating pump for home built-in floor',
      size: 'S',
      price: 2400,
      quantity: 1,
    },
    {
      id: '4',
      itemDescription: 'Smart ventilation system hub connectors',
      size: 'L',
      price: 9500,
      quantity: 0,
    },
  ];

  constructor(
    private gridConfig: OrderItemsGridConfig,
    private ordersColumnsDefinitions: OrderItemsGridColumnDefinitions,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.setupGridOptions();
    this.setupToolbar();
    this.gridOptions.dataSource = this.mockDataSource;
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

  onSelectionChanged = (event) => {
    this.selectedRow$.next(event.selectedRowsData[0]);
  };
}
