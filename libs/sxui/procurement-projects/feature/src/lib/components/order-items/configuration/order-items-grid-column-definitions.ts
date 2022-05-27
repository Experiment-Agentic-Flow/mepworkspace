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

  itemDescription = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.itemDescription`),
    dataField: 'itemDescription',
    name: 'itemDescription',
  });

  size = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.size`),
    dataField: 'size',
    name: 'size',
  });

  price = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.price`),
    dataField: 'price',
    name: 'price',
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
