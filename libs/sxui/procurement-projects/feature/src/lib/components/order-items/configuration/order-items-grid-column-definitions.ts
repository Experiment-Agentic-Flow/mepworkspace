import { Injectable } from '@angular/core';
import { createColumnOptions, createCompareRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class OrderItemsGridColumnDefinitions {
  private readonly translationBaseSelector = 'procurementProjects.projectDetails.orders.orderItems';

  constructor(private translocoService: TranslocoService) {}

  orderItemId = createColumnOptions({
    dataField: 'orderItemId',
    name: 'orderItemId',
    visible: false,
    showInColumnChooser: false,
  });

  orderItemDescription = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.itemDescription`),
    dataField: 'orderItemDescription',
    name: 'orderItemDescription',
    allowEditing: false,
  });

  orderItemSize = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.size`),
    dataField: 'orderItemSize',
    name: 'orderItemSize',
  });

  orderItemPrice = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.price`),
    dataField: 'orderItemPrice',
    name: 'orderItemPrice',
  });

  orderItemQty = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.quantity`),
    dataField: 'orderItemQty',
    alignment: 'right',
    name: 'orderItemQty',
    dataType: 'number',
    allowEditing: false,
  });
}
