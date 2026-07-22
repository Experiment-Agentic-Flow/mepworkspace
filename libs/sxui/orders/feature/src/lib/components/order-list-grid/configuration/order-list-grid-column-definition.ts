import { BomCellTemplateComponent } from './../templates/bom-cell-template.component';
import { PurchaseOrderCellTemplateComponent } from './../templates/purchase-order-cell-template.component';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { Injectable } from '@angular/core';
import { OrderStatusCellTemplateComponent } from '../templates/order-status-cell-template.components';
import { OrderProjectNameCellTemplateComponent } from '../templates/order-project-name-cell-template.component';
import { OrderErpSyncStatusCellTemplateComponent } from '../templates/order-erp-sync-status-cell-template.component';
import { OrderTotalCostCellTemplateComponent } from '../templates/order-total-cost-cell-template.component';

@Injectable()
export class OrderListGridColumnDefinition {
  private readonly translationBaseSelector = 'orders.orderListGrid';

  constructor(private translocoService: TranslocoService) {}

  get type() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.type`),
      dataField: 'phaseType',
      name: 'type',
      minWidth: 100,
      allowSearch: true,
      allowSorting: true,
      allowFiltering: true,
      filterType: 'exclude',
    });
  }

  get id() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.id`),
      dataField: 'number',
      name: 'number',
      minWidth: 100,
      allowSearch: true,
      customCellTemplate: {
        templateName: 'purchaseOrderTemplate',
        component: PurchaseOrderCellTemplateComponent,
      },
      allowSorting: true,
      sortingMethod: (value1, value2) => this.sortByPurchaseOrderNumber(value1, value2),
      sortOrder: 'desc',
    });
  }

  get supplier() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.supplier`),
      dataField: 'supplier',
      name: 'supplier',
      minWidth: 120,
      allowSearch: true,
      allowSorting: true,
      allowFiltering: true,
      filterType: 'exclude',
    });
  }

  get projectName() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.projectName`),
      dataField: 'projectName',
      name: 'projectName',
      customCellTemplate: {
        templateName: 'projectNameTemplate',
        component: OrderProjectNameCellTemplateComponent,
      },
      allowSearch: true,
      allowSorting: true,
      allowFiltering: true,
      filterType: 'exclude',
    });
  }

  get bomName() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.bomName`),
      dataField: 'bomName',
      name: 'bomName',
      minWidth: 145,
      allowSearch: true,
      customCellTemplate: {
        templateName: 'bomTemplate',
        component: BomCellTemplateComponent,
      },
      allowSorting: true,
      allowFiltering: true,
      filterType: 'exclude',
    });
  }

  get needByDate() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.needByDate`),
      dataField: 'requiredByDate',
      name: 'needByDate',
      dataType: 'date',
      minWidth: 185,
      format: this.translocoService.translate(`${this.translationBaseSelector}.dateFormat`),
      allowSorting: true,
    });
  }

  get lastModified() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.lastModified`),
      dataField: 'lastModifiedDate',
      name: 'lastModifiedDate',
      dataType: 'date',
      minWidth: 160,
      format: this.translocoService.translate(`${this.translationBaseSelector}.dateFormat`),
      allowSorting: true,
    });
  }

  get totalOrderAmount() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.totalOrderAmount`),
      dataField: 'totalCost',
      alignment: 'right',
      name: 'totalOrderAmount',
      minWidth: 170,
      customCellTemplate: {
        templateName: 'orderTotalCostCellTemplate',
        component: OrderTotalCostCellTemplateComponent,
      },
    });
  }

  get totalOfItems() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.totalOfItems`),
      dataField: 'totalQuantity',
      alignment: 'right',
      name: 'totalOfItems',
      minWidth: 180,
      customCellTemplate: {
        templateName: 'orderTotalCostCellTemplate',
        component: OrderTotalCostCellTemplateComponent,
      },
    });
  }

  get erpSyncStatus() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.erpSyncStatus`),
      dataField: 'erpSyncStatus.value',
      name: 'erpSyncStatus',
      minWidth: 175,
      customCellTemplate: {
        templateName: 'erpSyncStatusTemplate',
        component: OrderErpSyncStatusCellTemplateComponent,
      },
      allowSearch: true,
      allowSorting: true,
      allowFiltering: true,
      filterType: 'exclude',
    });
  }

  get status() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.status`),
      dataField: 'status.value',
      name: 'status',
      customCellTemplate: {
        templateName: 'statusTemplate',
        component: OrderStatusCellTemplateComponent,
      },
      minWidth: 120,
      allowSearch: true,
      allowSorting: true,
      allowFiltering: true,
      filterType: 'exclude',
    });
  }

  sortByPurchaseOrderNumber(orderNumber1: string, orderNumber2: string) {
    // Handling null values
    if (!orderNumber1 && orderNumber2) return -1;
    if (!orderNumber1 && !orderNumber2) return 0;
    if (orderNumber1 && !orderNumber2) return 1;

    const number1 = parseInt(orderNumber1.substring(2));
    const number2 = parseInt(orderNumber2.substring(2));

    return number1 - number2;
  }
}
