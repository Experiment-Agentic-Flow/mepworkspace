import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { OrderItemsCellTemplateComponent } from '../templates/order-items-cell-template.component';

@Injectable()
export class OrderItemsGridColumnDefinitions {
  private readonly translationBaseSelector = 'procurementProjects.projectDetails.orders.orderItems';

  constructor(private translocoService: TranslocoService) {}

  id = createColumnOptions({
    dataField: 'id',
    name: 'id',
    visible: false,
    showInColumnChooser: false,
  });

  description = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.itemDescription`),
    dataField: 'description',
    name: 'description',
  });

  size = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.size`),
    dataField: 'size',
    name: 'size',
  });

  totalPrice = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.price`),
    dataField: 'totalPrice',
    name: 'totalPrice',
  });

  quantity = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.quantity`),
    dataField: 'quantity',
    alignment: 'right',
    name: 'quantity',
    dataType: 'number',
    customCellTemplate: {
      templateName: 'orderItemsNotificationCellTemplate',
      component: OrderItemsCellTemplateComponent,
    },
  });
}
