import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Injectable } from "@angular/core";

@Injectable()
export class OrderListGridColumnDefinition {
  private readonly translationBaseSelector = 'orders.orderListGrid';
  public isProducNameVisible: boolean;

  constructor(private translocoService: TranslocoService) {}

  get po() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.po#`),
      dataField: 'po',
      name: 'po',
      sortOrder: 'asc',
      minWidth: 50
    });
  }

  get supplier() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.supplier`),
      dataField: 'supplier',
      name: 'supplier',
    });
  }

  get projectName() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.projectName`),
      dataField: 'projectName',
      name: 'projectName',
      visible: this.isProducNameVisible
    });
  }

  get bomName() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.bomName`),
      dataField: 'bomName',
      name: 'bomName'
    });
  }

  get needByDate() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.needByDate`),
      dataField: 'needByDate',
      name: 'needByDate',
      dataType: 'date',
      format: this.translocoService.translate(`${this.translationBaseSelector}.dateFormat`)
    });
  }

  get lastModified() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.lastModified`),
      dataField: 'lastModified',
      name: 'lastModified',
      dataType: 'date',
      format: this.translocoService.translate(`${this.translationBaseSelector}.dateFormat`)
    });
  }

  get totalOrderAmount() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.totalOrderAmount`),
      dataField: 'totalOrderAmount',
      name: 'totalOrderAmount'
    });
  }

  get totalOfItems() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.totalOfItems`),
      dataField: 'totalOfItems',
      name: 'totalOfItems'
    });
  }

  get status() {
    return createColumnOptions({
      allowResizing: true,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.status`),
      dataField: 'status',
      name: 'status'
    });
  }
}
