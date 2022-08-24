import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Injectable } from "@angular/core";

@Injectable()
export class OrderListGridColumnDefinition {
  private readonly translationBaseSelector = 'orders.orderListGrid';

  constructor(private translocoService: TranslocoService) {}

  po = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate(`${this.translationBaseSelector}.supplier`),
    dataField: 'po',
    sortOrder: 'asc',
    minWidth: 50
  });

  supplier = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate(`${this.translationBaseSelector}.supplier`),
    dataField: 'supplier'
  });

  projectName = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate(`${this.translationBaseSelector}.projectName`),
    dataField: 'projectName'
  });

  bomName = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate(`${this.translationBaseSelector}.bomName`),
    dataField: 'bomName'
  });

  needByDate = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate(`${this.translationBaseSelector}.needByDate`),
    dataField: 'needByDate',
    dataType: 'date',
    format: this.translocoService.translate(`${this.translationBaseSelector}.dateFormat`)
  });

  lastModified = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate(`${this.translationBaseSelector}.lastModified`),
    dataField: 'lastModified',
    dataType: 'date',
    format: this.translocoService.translate(`${this.translationBaseSelector}.dateFormat`)
  });

  totalOrderAmount = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate(`${this.translationBaseSelector}.totalOrderAmount`),
    dataField: 'totalOrderAmount'
  });

  totalOfItems = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate(`${this.translationBaseSelector}.totalOfItems`),
    dataField: 'totalOfItems'
  });

  status = createColumnOptions({
    allowResizing: false,
    caption: this.translocoService.translate(`${this.translationBaseSelector}.status`),
    dataField: 'status'
  });
}
