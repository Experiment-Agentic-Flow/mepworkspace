import { BomCellTemplateComponent } from './../templates/bom-cell-template.component';
import { PurchaseOrderCellTemplateComponent } from './../templates/purchase-order-cell-template.component';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Injectable } from "@angular/core";
import { OrderStatusCellTemplateComponent } from '../templates/order-status-cell-template.components';
import { OrderProjectNameCellTemplateComponent } from '../templates/order-project-name-cell-template.component';

@Injectable()
export class OrderListGridColumnDefinition {
  private readonly translationBaseSelector = 'orders.orderListGrid';

  constructor(private translocoService: TranslocoService) {}

  get po() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.po#`),
      dataField: 'number',
      name: 'number',
      sortOrder: 'asc',
      minWidth: 50,
      allowSearch: true,
      customCellTemplate: {
        templateName: 'purchaseOrderTemplate',
        component: PurchaseOrderCellTemplateComponent
      },
      calculateSortValue: (rowData) => {
        rowData.number.replace(/\D/g, '')
      }
    });
  }

  get supplier() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.supplier`),
      dataField: 'supplier',
      name: 'supplier',
      allowSearch: true
    });
  }

  get projectName() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.projectName`),
      dataField: 'projectName',
      name: 'projectName',
      customCellTemplate : {
        templateName: 'projectNameTemplate',
        component: OrderProjectNameCellTemplateComponent
      },
      allowSearch: true
    });
  }

  get bomName() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.bomName`),
      dataField: 'bomName',
      name: 'bomName',
      allowSearch: true,
      customCellTemplate: {
        templateName: 'bomTemplate',
        component: BomCellTemplateComponent
      }
    });
  }

  get needByDate() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.needByDate`),
      dataField: 'requiredByDate',
      name: 'needByDate',
      dataType: 'date',
      format: this.translocoService.translate(`${this.translationBaseSelector}.dateFormat`)
    });
  }

  get lastModified() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.lastModified`),
      dataField: 'lastModifiedDate',
      name: 'lastModifiedDate',
      dataType: 'date',
      format: this.translocoService.translate(`${this.translationBaseSelector}.dateFormat`)
    });
  }

  get totalOrderAmount() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.totalOrderAmount`),
      dataField: 'totalCost',
      name: 'totalOrderAmount',
      format: 'currency'
    });
  }

  get totalOfItems() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.totalOfItems`),
      dataField: 'totalQuantity',
      name: 'totalOfItems'
    });
  }

  get status() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.status`),
      dataField: 'status',
      name: 'status',
      customCellTemplate : {
        templateName: 'statusTemplate',
        component: OrderStatusCellTemplateComponent
      },
      allowSearch: true
    });
  }
}
